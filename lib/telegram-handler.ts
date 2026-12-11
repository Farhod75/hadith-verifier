// lib/telegram-handler.ts
// P398: what @HadithVerifierBot does with one private message. The webhook route
// (app/api/telegram/webhook/route.ts) answers Telegram at once and runs this after the
// response; everything it touches comes in as a dependency so tests/telegram-bot.spec.ts
// can drive it without Telegram, the model or the network.

import type { AnalyzeInput, AnalyzeOutcome } from '@/lib/analyze'
import type { AlbumPart, AlbumResult } from '@/lib/telegram-album'
import { rateLimitMessage } from '@/lib/analyze-limit'
import {
  type BotLang, LANGS, MIN_TEXT, classifyInput, detectPostLang, formatBlocks, langFromTelegram, pack, scribeLang,
  ui, videoPostText, welcomeMulti, welcomeText,
} from '@/lib/telegram-bot'

type TgFile = { file_id: string; file_size?: number; mime_type?: string; file_name?: string; duration?: number }
export type Media = { bytes: Uint8Array; fileName: string; mimeType: string }

export type TgMessage = {
  message_id: number
  chat: { id: number; type: string }
  from?: { id: number; language_code?: string }
  text?: string; caption?: string
  media_group_id?: string   // P479: photos sent together as an album
  photo?: { file_id: string; file_size?: number }[]
  document?: TgFile
  video?: TgFile; video_note?: TgFile; animation?: TgFile; voice?: TgFile; audio?: TgFile
}

export type Deps = {
  send: (method: string, body: Record<string, unknown>) => Promise<any>
  analyze: (input: AnalyzeInput) => Promise<AnalyzeOutcome>
  downloadImage: (fileId: string) => Promise<{ base64: string; mediaType: string } | null>
  userAllowed: (userId: number) => boolean
  dailyAllowed: () => boolean
  // P405: video files (REEL_LINK_CHECK.md)
  downloadMedia: (fileId: string) => Promise<Media | 'too_large' | null>
  transcribe: (media: Media) => Promise<{ text: string; languageCode?: string } | null>
  // P411: answered by the shared Supabase counter in production (lib/shared-limit.ts)
  videoUserAllowed: (userId: number) => boolean | Promise<boolean>
  videoDailyAllowed: () => boolean | Promise<boolean>
  // P479: shared store for album parts; absent or null -> each photo is checked alone
  collectAlbum?: (part: AlbumPart) => Promise<AlbumResult>
}

export const USER_HOURLY_CAP = 10
export const BOT_DAILY_CAP = 300
// P405, operator 2026-11-11: low on purpose - he pays for every check. Raise only with the paid tier.
export const VIDEO_USER_DAILY_CAP = 3
export const VIDEO_BOT_DAILY_CAP = 30
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024     // Bot API getFile's limit

/** At most `cap` per user per UTC day, in this instance's memory. */
export function createUserDailyLimiter(cap = VIDEO_USER_DAILY_CAP) {
  let day = ''
  const hits = new Map<number, number>()
  return (userId: number, now = new Date()) => {
    const d = now.toISOString().slice(0, 10)
    if (d !== day) { day = d; hits.clear() }
    const n = hits.get(userId) || 0
    if (n >= cap) return false
    hits.set(userId, n + 1)
    return true
  }
}

/** The video, voice or audio a message carries (a video sent as a file counts), or null. */
export function mediaOf(msg: TgMessage): TgFile | null {
  const doc = msg.document && /^(video|audio)\//.test(msg.document.mime_type || '') ? msg.document : null
  return msg.video || msg.video_note || msg.animation || msg.voice || msg.audio || doc || null
}

/** At most `cap` checks per user per rolling hour, in this instance's memory. */
export function createUserLimiter(cap = USER_HOURLY_CAP, windowMs = 3_600_000) {
  const hits = new Map<number, number[]>()
  return (userId: number, now = Date.now()) => {
    const recent = (hits.get(userId) || []).filter(t => now - t < windowMs)
    if (recent.length >= cap) { hits.set(userId, recent); return false }
    recent.push(now); hits.set(userId, recent)
    if (hits.size > 5000) hits.delete(hits.keys().next().value as number)
    return true
  }
}

export function createDailyCounter(cap = BOT_DAILY_CAP) {
  let day = '', count = 0
  return (now = new Date()) => {
    const d = now.toISOString().slice(0, 10)
    if (d !== day) { day = d; count = 0 }
    if (count >= cap) return false
    count++
    return true
  }
}

const html = { parse_mode: 'HTML', link_preview_options: { is_disabled: true } }

export async function handleMessage(msg: TgMessage, deps: Deps): Promise<void> {
  const chatId = msg.chat.id
  const appLang = langFromTelegram(msg.from?.language_code)
  let text = msg.text || msg.caption || ''

  if (msg.text && msg.text.startsWith('/')) {
    const cmd = msg.text.split(/\s+/)[0].slice(1).split('@')[0].toLowerCase()
    const named: Record<string, BotLang> = { lang_en: 'en', lang_ru: 'ru', lang_uz: 'uz', lang_uzl: 'uz_latin', lang_tj: 'tj', lang_ar: 'ar' }
    if (named[cmd]) {
      await deps.send('sendMessage', { chat_id: chatId, text: ui('langNote', named[cmd]) })
      return
    }
    // P399: an English or unknown app language gets the four-language welcome
    await deps.send('sendMessage', { chat_id: chatId, text: appLang === 'en' ? welcomeMulti() : welcomeText(appLang), ...html })
    return
  }

  const imageFile = msg.photo?.length ? msg.photo[msg.photo.length - 1].file_id
    : (msg.document && (msg.document.mime_type || '').startsWith('image/')) ? msg.document.file_id : null
  // P479: an album arrives as one message per photo; only the first part answers, for all of them
  let imageFiles: string[] = imageFile ? [imageFile] : []
  if (imageFile && msg.media_group_id && deps.collectAlbum) {
    const album = await deps.collectAlbum({
      groupId: msg.media_group_id, chatId: msg.chat.id, messageId: msg.message_id, fileId: imageFile, caption: text,
    })
    if (album) {
      if (!album.lead) return
      imageFiles = album.fileIds
      text = album.caption || text
    }
  }
  const media = mediaOf(msg)
  const kind = classifyInput(text, !!imageFile, !!media)
  let lang: BotLang = detectPostLang(text) || appLang
  const userId = msg.from?.id ?? chatId
  const say = (t: string) => deps.send('sendMessage', { chat_id: chatId, text: t })

  if (kind === 'too_short') { await say(ui('tooShort', lang)); return }
  if (kind === 'other_link') { await say(ui('otherLink', lang)); return }
  if (kind === 'video') {
    // size first: a refusal Telegram would give anyway must not use up a check
    if ((media!.file_size ?? 0) > MAX_VIDEO_BYTES) { await say(ui('videoTooLarge', lang)); return }
    if (!(await deps.videoUserAllowed(userId))) { await say(ui('videoUserLimit', lang)); return }
    if (!(await deps.videoDailyAllowed())) { await say(ui('videoDailyLimit', lang)); return }
  } else if (!deps.userAllowed(userId)) { await say(ui('userLimit', lang)); return }
  if (!deps.dailyAllowed()) { await say(rateLimitMessage(lang)); return }

  const status = await deps.send('sendMessage', { chat_id: chatId, text: ui('checking', lang), reply_parameters: { message_id: msg.message_id } })
  const statusId: number | undefined = status?.result?.message_id
  const replace = async (body: Record<string, unknown>) => statusId
    ? deps.send('editMessageText', { chat_id: chatId, message_id: statusId, ...body })
    : deps.send('sendMessage', { chat_id: chatId, ...body })

  try {
    await deps.send('sendChatAction', { chat_id: chatId, action: 'typing' })
    let images: { base64: string; mediaType: string }[] = []
    let postText = text
    const extra: { transcript?: string } = {}
    if (kind === 'image' && imageFiles.length) {
      const got = await Promise.all(imageFiles.map(f => deps.downloadImage(f)))
      if (got.some(g => !g)) { await replace({ text: ui('failed', lang) }); return }
      images = got as { base64: string; mediaType: string }[]
    }
    if (kind === 'video') {
      const file = await deps.downloadMedia(media!.file_id)
      if (file === 'too_large') { await replace({ text: ui('videoTooLarge', lang) }); return }
      if (!file) { await replace({ text: ui('failed', lang) }); return }
      const heard = await deps.transcribe(file)
      if (!heard) { await replace({ text: ui('failed', lang) }); return }
      const transcript = (heard.text || '').trim()
      if (transcript.length < MIN_TEXT && text.trim().length < MIN_TEXT) { await replace({ text: ui('noSpeech', lang) }); return }
      lang = detectPostLang(text) || detectPostLang(transcript) || scribeLang(heard.languageCode) || appLang
      postText = videoPostText(text, transcript)
      extra.transcript = transcript
    }
    // P480: a screenshot without a caption is answered in the language written on it, not the app's
    const autoLang = images.length > 0 && !detectPostLang(text)
    const outcome = await deps.analyze({
      postText, lang, imageBase64: images[0]?.base64, imageMediaType: images[0]?.mediaType,
      images: images.length ? images.map(i => ({ data: i.base64, mediaType: i.mediaType })) : undefined,
      ...(autoLang ? { autoLang: true } : {}),
    })
    if (!outcome.ok) { await replace({ text: ui('failed', lang) }); return }
    if (autoLang && (LANGS as readonly string[]).includes(outcome.result?.reply_lang)) lang = outcome.result.reply_lang as BotLang
    const messages = pack(formatBlocks(outcome.result, lang, extra))
    const first = await replace({ text: messages[0], ...html })
    if (first && first.ok === false) {
      // Telegram refused the HTML (it should not - everything is escaped): send it as plain text
      await replace({ text: messages[0].replace(/<[^>]+>/g, '') })
    }
    for (const m of messages.slice(1)) await deps.send('sendMessage', { chat_id: chatId, text: m, ...html })
  } catch (e: any) {
    console.error('telegram bot: check failed:', e?.message)
    await replace({ text: ui('failed', lang) }).catch(() => undefined)
  }
}
