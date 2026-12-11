// tests/telegram-bot.spec.ts
// P398: @HadithVerifierBot - helpers and the message handler with fake Telegram/model
// (no server, no network), plus the webhook route refusing anyone without the secret.
import { test, expect } from '@playwright/test'
import {
  LANGS, UI, VERDICT_LABEL, classifyInput, detectPostLang, formatBlocks, langFromTelegram, pack, scribeLang, videoPostText,
} from '../lib/telegram-bot'
import {
  createDailyCounter, createUserDailyLimiter, createUserLimiter, handleMessage, type Deps, type TgMessage,
} from '../lib/telegram-handler'
import { bumpCounter, secondsToWindowEnd } from '../lib/shared-limit'
import { collectAlbumPart } from '../lib/telegram-album'

const RESULT = {
  verdict: 'fabricated', confidence: 'high',
  claim_summary: 'Reading <Fatiha> 4 times = 4000 days_of_charity *reward*',
  analysis: 'No isnad & no collection.',
  red_flags: ['Reward inflation', '  '],
  authentic_alternative: 'Fatiha is the greatest surah (Bukhari 4474).',
  references: [
    { source: 'Sahih al-Bukhari', url: 'https://sunnah.com/bukhari:4474', description: 'the greatest surah', authority: 'tier1' },
    { source: 'No link', url: '', description: '', authority: 'tier3' },
  ],
  suggested_comment: 'Assalamu alaykum <3 - please check before sharing.',
}

test.describe('bot helpers (P398)', () => {
  test('Telegram app language -> reply language', () => {
    expect(langFromTelegram('ru')).toBe('ru')
    expect(langFromTelegram('tg')).toBe('tj')
    expect(langFromTelegram('uz')).toBe('uz')
    expect(langFromTelegram('en-US')).toBe('en')
    expect(langFromTelegram(undefined)).toBe('en')
    expect(langFromTelegram('de')).toBe('en')
  })

  test('a reply goes in the language of the post', () => {
    expect(detectPostLang('Расулуллоҳ соллаллоҳу алайҳи васаллам айтдилар: ким ухлашдан олдин ўқиса')).toBe('uz')
    expect(detectPostLang('Паёмбар (с) фармуданд: ҳар кӣ пеш аз хоб сураи Ихлосро се бор бихонад')).toBe('tj')
    expect(detectPostLang('Пророк, мир ему, сказал: кто прочитает эту суру семь раз перед сном')).toBe('ru')
    expect(detectPostLang("Rasululloh aytdilar: kim uxlashdan oldin 4 marta Fotiha oʻqisa savob yoziladi va bilan")).toBe('uz_latin')
    expect(detectPostLang('The Prophet said whoever reads this dua seven times will be forgiven')).toBe('en')
  })

  test('Arabic alone, links and hashtags do not decide the language', () => {
    expect(detectPostLang('قال رسول الله صلى الله عليه وسلم من قرأ')).toBeNull()
    expect(detectPostLang('https://www.instagram.com/reel/DeuKjPEBFKT/?igsh=abcdefghijklmnop')).toBeNull()
    expect(detectPostLang('Пророк сказал: кто прочитает суру #hadith #islam #sunnah https://t.me/x')).toBe('ru')
  })

  test('what the user sent', () => {
    expect(classifyInput('', true, false)).toBe('image')
    expect(classifyInput('Пророк сказал: кто прочитает эту суру', false, false)).toBe('text')
    expect(classifyInput('https://www.instagram.com/reel/DeuKjPEBFKT/', false, false)).toBe('other_link')
    expect(classifyInput('', false, true)).toBe('video')                       // P405
    expect(classifyInput('Пророк сказал: кто прочитает эту суру', false, true)).toBe('video')
    expect(classifyInput('ok', false, false)).toBe('too_short')
    expect(classifyInput('Смотрите! Пророк сказал: кто прочитает https://www.tiktok.com/@x/video/1', false, false)).toBe('text')
    expect(classifyInput('https://vm.tiktok.com/ZMabc123/', false, false)).toBe('other_link')   // P406
    expect(classifyInput('https://www.tiktok.com/@sahihhadithreels/video/7703031428207955213?is_from_webapp=1', false, false)).toBe('other_link')
    expect(classifyInput('Смотрите! Пророк сказал: кто прочитает https://youtu.be/abc', false, false)).toBe('text')
  })

  test('every model string is escaped; Markdown characters are harmless', () => {
    const text = formatBlocks(RESULT, 'en').join('\n\n')
    expect(text).toContain('&lt;Fatiha&gt;')
    expect(text).toContain('&amp; no collection')
    expect(text).toContain('&lt;3')
    expect(text).not.toContain('<Fatiha>')
    expect(text).toContain('days_of_charity *reward*')
  })

  test('verdict, sources, the comment to copy and the not-a-fatwa line', () => {
    const blocks = formatBlocks(RESULT, 'ru')
    const text = blocks.join('\n\n')
    expect(text).toContain('Выдуманный')
    expect(text).toContain('<a href="https://sunnah.com/bukhari:4474">Sahih al-Bukhari</a>')
    expect(text).toContain('• No link')
    expect(text).toContain('<code>Assalamu alaykum &lt;3')
    expect(blocks[blocks.length - 1]).toContain('не фетва')
    expect(text.split('• ').length - 1).toBe(3)            // the empty red flag is dropped
  })

  test('every language has every string', () => {
    for (const [k, table] of Object.entries(UI)) expect(Object.keys(table).sort(), k).toEqual([...LANGS].sort())
    for (const [k, table] of Object.entries(VERDICT_LABEL)) expect(Object.keys(table).sort(), k).toEqual([...LANGS].sort())
  })

  test('long answers split between blocks, never inside one', () => {
    const msgs = pack(['<b>a</b>' + 'x'.repeat(1500), '<i>b</i>' + 'y'.repeat(1500), '<code>c</code>' + 'z'.repeat(1500)], 3200)
    expect(msgs).toHaveLength(2)
    expect(msgs.every(m => m.length <= 3200)).toBe(true)
    const one = pack(['<code>' + '<'.repeat(5000) + '</code>'], 4000)
    expect(one).toHaveLength(1)
    expect(one[0].length).toBeLessThanOrEqual(4000)
    expect(one[0]).not.toContain('<code>')
  })

  test('ten checks an hour per user; a daily cap for the bot', () => {
    const allow = createUserLimiter(10, 3_600_000)
    for (let i = 0; i < 10; i++) expect(allow(1, 100_000 + i)).toBe(true)
    expect(allow(1, 200_000)).toBe(false)
    expect(allow(2, 200_000)).toBe(true)
    expect(allow(1, 100_000 + 3_600_001)).toBe(true)
    const daily = createDailyCounter(2)
    const d = new Date(Date.UTC(2026, 10, 11, 9))
    expect(daily(d)).toBe(true); expect(daily(d)).toBe(true); expect(daily(d)).toBe(false)
    expect(daily(new Date(Date.UTC(2026, 10, 12, 0, 1)))).toBe(true)
  })
})

// ---- the handler with fake Telegram and a fake model ---------------------------------
function fakeDeps(over: Partial<Deps> = {}) {
  const calls: { method: string; body: any }[] = []
  const analyzed: any[] = []
  const downloads: number[] = []
  const deps: Deps = {
    send: async (method, body) => { calls.push({ method, body }); return { ok: true, result: { message_id: 99 } } },
    analyze: async (input) => { analyzed.push(input); return { ok: true, result: RESULT } },
    downloadImage: async () => ({ base64: 'QUJD', mediaType: 'image/jpeg' }),
    userAllowed: () => true,
    dailyAllowed: () => true,
    downloadMedia: async () => { downloads.push(1); return { bytes: new Uint8Array([1, 2, 3]), fileName: 'file_1.mp4', mimeType: 'video/mp4' } },
    transcribe: async () => ({ text: 'Пророк, мир ему, сказал: кто прочитает Фатиху четыре раза, получит награду за четыре тысячи дней', languageCode: 'rus' }),
    videoUserAllowed: () => true,
    videoDailyAllowed: () => true,
    ...over,
  }
  return { deps, calls, analyzed, downloads }
}
const msg = (m: Partial<TgMessage>): TgMessage => ({ message_id: 5, chat: { id: 7, type: 'private' }, from: { id: 1, language_code: 'ru' }, ...m })

test.describe('bot handler (P398)', () => {
  test('a Tajik post: "checking" in place, then the answer in Tajik as HTML', async () => {
    const { deps, calls, analyzed } = fakeDeps()
    await handleMessage(msg({ text: 'Паёмбар (с) фармуданд: ҳар кӣ пеш аз хоб сураи Ихлосро се бор бихонад' }), deps)
    expect(analyzed[0].lang).toBe('tj')
    expect(calls[0].method).toBe('sendMessage')
    expect(calls[0].body.text).toContain('Месанҷам')
    const edit = calls.find(c => c.method === 'editMessageText')!
    expect(edit.body.message_id).toBe(99)
    expect(edit.body.parse_mode).toBe('HTML')
    expect(edit.body.text).toContain('Сохта')
    expect(edit.body.text).toContain('фатво')
  })

  test('a photo with a caption goes to the model as an image', async () => {
    const { deps, analyzed } = fakeDeps()
    await handleMessage(msg({ photo: [{ file_id: 'small' }, { file_id: 'big' }], caption: '' }), deps)
    expect(analyzed[0].imageBase64).toBe('QUJD')
    expect(analyzed[0].lang).toBe('ru')                    // no text: the Telegram app language
  })

  test('an Instagram reel link gets "send the video itself" and no model call (P405)', async () => {
    const { deps, calls, analyzed } = fakeDeps()
    await handleMessage(msg({ text: 'https://www.instagram.com/reel/DeuKjPEBFKT/', from: { id: 1, language_code: 'uz' } }), deps)
    expect(analyzed).toHaveLength(0)
    expect(calls[0].body.text).toContain('Видеони сақлаб')
  })

  test('/start shows the welcome; /lang_tj explains the language rule in Tajik', async () => {
    const a = fakeDeps(); await handleMessage(msg({ text: '/start' }), a.deps)
    expect(a.calls[0].body.text).toContain('Перешлите мне любой пост')
    const b = fakeDeps(); await handleMessage(msg({ text: '/lang_tj' }), b.deps)
    expect(b.calls[0].body.text).toContain('забони пости фиристодашуда')
    expect(a.analyzed.length + b.analyzed.length).toBe(0)
  })

  test('the user cap answers without calling the model', async () => {
    const { deps, calls, analyzed } = fakeDeps({ userAllowed: () => false })
    await handleMessage(msg({ text: 'Пророк, мир ему, сказал: кто прочитает эту суру семь раз' }), deps)
    expect(analyzed).toHaveLength(0)
    expect(calls[0].body.text).toContain('10 проверок')
  })

  test('a failed analysis replaces "checking" with the failure message', async () => {
    const { deps, calls } = fakeDeps({ analyze: async () => ({ ok: false, status: 500, error: 'x' }) })
    await handleMessage(msg({ text: 'Пророк, мир ему, сказал: кто прочитает эту суру семь раз' }), deps)
    expect(calls.at(-1)!.method).toBe('editMessageText')
    expect(calls.at(-1)!.body.text).toContain('не удалась')
  })
})

test('the webhook refuses a request without the secret', async ({ request }) => {
  const r = await request.post('/api/telegram/webhook', { data: { message: { message_id: 1, chat: { id: 1, type: 'private' }, text: 'hi' } } })
  expect([401, 503]).toContain(r.status())                 // 503 locally (no token), 401 in production
})


test('/start from an English or unknown app language greets in RU, UZ, TJ and EN (P399)', async () => {
  for (const code of ['en', 'de', undefined]) {
    const { deps, calls } = fakeDeps()
    await handleMessage(msg({ text: '/start', from: { id: 1, language_code: code } }), deps)
    const text = calls[0].body.text
    expect(text).toContain('Перешлите пост')
    expect(text).toContain('Ҳадисли постни')
    expect(text).toContain('Постро бо ҳадис')
    expect(text).toContain('Forward a post')
  }
  const tj = fakeDeps(); await handleMessage(msg({ text: '/start', from: { id: 1, language_code: 'tg' } }), tj.deps)
  expect(tj.calls[0].body.text).toContain('Ба ман ҳар гуна постеро')
  expect(tj.calls[0].body.text).not.toContain('Forward a post')
})


// ---- P405/P406: video files and video links (REEL_LINK_CHECK.md) ----------------------
test.describe('video check (P405)', () => {
  const FAKE = 'кто прочитает Фатиху четыре раза, получит награду за четыре тысячи дней'
  const judge = (t: string) => ({ ok: true as const, result: { ...RESULT, verdict: t.includes(FAKE) ? 'fabricated' : 'authentic' } })

  test('helpers: Scribe language codes, a 3-a-day user cap', () => {
    expect(scribeLang('rus')).toBe('ru'); expect(scribeLang('uzb')).toBe('uz'); expect(scribeLang('tgk')).toBe('tj')
    expect(scribeLang('ara')).toBe('ar'); expect(scribeLang('deu')).toBeNull(); expect(scribeLang(undefined)).toBeNull()
    const allow = createUserDailyLimiter(3)
    const d = new Date(Date.UTC(2026, 10, 11, 9))
    expect([allow(1, d), allow(1, d), allow(1, d), allow(1, d)]).toEqual([true, true, true, false])
    expect(allow(2, d)).toBe(true)
    expect(allow(1, new Date(Date.UTC(2026, 10, 12, 0, 1)))).toBe(true)
  })

  test('a transcript quoting a fabricated hadith reaches the same verdict as the same text pasted', async () => {
    const pasted = fakeDeps({ analyze: async (i) => judge(i.postText) })
    await handleMessage(msg({ text: 'Пророк, мир ему, сказал: ' + FAKE }), pasted.deps)
    const video = fakeDeps({ analyze: async (i) => { video.analyzed.push(i); return judge(i.postText) } })
    await handleMessage(msg({ video: { file_id: 'v1', file_size: 3_000_000 } }), video.deps)
    const verdict = (c: { method: string; body: any }[]) => c.find(x => x.method === 'editMessageText')!.body.text
    expect(verdict(pasted.calls)).toContain('Выдуманный')
    expect(verdict(video.calls)).toContain('Выдуманный')
    expect(video.analyzed[0].postText).toContain('Spoken in the video')
    expect(video.analyzed[0].lang).toBe('ru')                     // from the transcript
    expect(verdict(video.calls)).toContain('Что я услышал')      // the transcript is shown
  })

  test('the caption and the speech both go to the model', async () => {
    const { deps, analyzed } = fakeDeps()
    await handleMessage(msg({ video: { file_id: 'v1' }, caption: 'Паёмбар (с) фармуданд: ҳар кӣ пеш аз хоб бихонад' }), deps)
    expect(analyzed[0].postText).toContain('Caption of the video')
    expect(analyzed[0].postText).toContain('Spoken in the video')
    expect(analyzed[0].lang).toBe('tj')                           // the caption decides first
  })

  test('a video over 20 MB gets "too large", is not downloaded and uses up no check', async () => {
    let used = 0
    const { deps, calls, analyzed, downloads } = fakeDeps({ videoUserAllowed: () => { used++; return true } })
    await handleMessage(msg({ video: { file_id: 'big', file_size: 25 * 1024 * 1024 } }), deps)
    expect(calls[0].body.text).toContain('больше 20 МБ')
    expect(downloads).toHaveLength(0); expect(analyzed).toHaveLength(0); expect(used).toBe(0)
  })

  test('a file Telegram calls too big (size unknown up front) gets the same answer, not a crash', async () => {
    const { deps, calls, analyzed } = fakeDeps({ downloadMedia: async () => 'too_large' })
    await handleMessage(msg({ video: { file_id: 'big' } }), deps)
    expect(calls.at(-1)!.body.text).toContain('больше 20 МБ')
    expect(analyzed).toHaveLength(0)
  })

  test('the per-user and the daily video limits answer without downloading', async () => {
    const a = fakeDeps({ videoUserAllowed: () => false })
    await handleMessage(msg({ video: { file_id: 'v' } }), a.deps)
    expect(a.calls[0].body.text).toContain('3 проверки видео')
    const b = fakeDeps({ videoDailyAllowed: () => false })
    await handleMessage(msg({ video: { file_id: 'v' } }), b.deps)
    expect(b.calls[0].body.text).toContain('лимит проверки видео исчерпан')
    expect(a.downloads.length + b.downloads.length + a.analyzed.length + b.analyzed.length).toBe(0)
  })

  test('no speech and no caption: says so, no model call', async () => {
    const { deps, calls, analyzed } = fakeDeps({ transcribe: async () => ({ text: '', languageCode: 'rus' }) })
    await handleMessage(msg({ animation: { file_id: 'gif' } }), deps)
    expect(calls.at(-1)!.body.text).toContain('не расслышал речи')
    expect(analyzed).toHaveLength(0)
  })

  test('a failed transcription replaces "checking" with the failure message', async () => {
    const { deps, calls, analyzed } = fakeDeps({ transcribe: async () => null })
    await handleMessage(msg({ voice: { file_id: 'v' } }), deps)
    expect(calls.at(-1)!.body.text).toContain('не удалась')
    expect(analyzed).toHaveLength(0)
  })

  test('a TikTok link gets "send the video itself", no model call (P406: oEmbed has no caption)', async () => {
    const { deps, calls, analyzed } = fakeDeps()
    await handleMessage(msg({ text: 'https://www.tiktok.com/@sahihhadithreels/video/7703031428207955213?is_from_webapp=1&sender_device=pc' }), deps)
    expect(analyzed).toHaveLength(0)
    expect(calls[0].body.text).toContain('Ссылки Instagram, TikTok')
  })

  test('the model is told the transcript\'s punctuation and quotes are the recogniser\'s (P406)', () => {
    const t = videoPostText('', 'Пророк сказал: "Кто не благодарит людей, тот не благодарит Аллаха. Благодари людей".')
    expect(t).toContain('quotation marks in it were added by the recogniser')
    expect(t).toContain('do not raise a red flag based on them')
  })
})

// ---- P411: the shared counter -----------------------------------------------------
test.describe('shared counter (P411)', () => {
  const fakeFetch = (reply: unknown, ok = true) => {
    const sent: any[] = []
    const f = async (url: string, init: RequestInit) => { sent.push({ url, body: JSON.parse(String(init.body)) }); return { ok, json: async () => reply } }
    return { f, sent }
  }
  const o = (f: any) => ({ url: 'https://x.supabase.co/', serviceKey: 'k', fetchImpl: f })

  test('calls bump_counter with key, window and cap; true / false pass through', async () => {
    const a = fakeFetch(true)
    expect(await bumpCounter('bot:video:all', 86400, 30, o(a.f))).toBe(true)
    expect(a.sent[0].url).toBe('https://x.supabase.co/rest/v1/rpc/bump_counter')
    expect(a.sent[0].body).toEqual({ p_key: 'bot:video:all', p_window_seconds: 86400, p_cap: 30 })
    expect(await bumpCounter('k', 60, 1, o(fakeFetch(false).f))).toBe(false)
  })

  test('an error, a non-boolean or no configuration is "unavailable" (null), never "allowed"', async () => {
    expect(await bumpCounter('k', 60, 1, o(fakeFetch({ code: 'x' }, false).f))).toBeNull()
    expect(await bumpCounter('k', 60, 1, o(fakeFetch('yes').f))).toBeNull()
    expect(await bumpCounter('k', 60, 1, o(async () => { throw new Error('down') }))).toBeNull()
    expect(await bumpCounter('k', 60, 1, { url: '', serviceKey: '' })).toBeNull()
  })

  test('window end is aligned to UTC', () => {
    expect(secondsToWindowEnd(86400, Date.UTC(2026, 10, 12, 23, 59, 0))).toBe(60)
    expect(secondsToWindowEnd(600, Date.UTC(2026, 10, 12, 0, 0, 0))).toBe(600)
  })

  test('the handler awaits asynchronous video limits', async () => {
    const { deps, calls, downloads } = fakeDeps({ videoUserAllowed: async () => false })
    await handleMessage(msg({ video: { file_id: 'v' } }), deps)
    expect(calls[0].body.text).toContain('3 проверки видео')
    expect(downloads).toHaveLength(0)
  })
})

// ---- P479: an album (several photos sent together) is checked once, as one post ----------
test.describe('album (P479)', () => {
  const part = (messageId: number, caption = '') => msg({ message_id: messageId, media_group_id: 'g1', photo: [{ file_id: `f${messageId}` }], caption })

  test('the first part checks every photo of the album together; the others stay quiet', async () => {
    const parts = [{ id: 11, f: 'f11', c: 'Пророк сказал: кто прочитает эту суру' }, { id: 12, f: 'f12', c: '' }, { id: 13, f: 'f13', c: '' }]
    const album = async (p: { messageId: number }) => ({
      lead: p.messageId === 11, fileIds: parts.map(x => x.f), caption: parts[0].c, total: 3,
    })
    const lead = fakeDeps({ collectAlbum: album })
    await handleMessage(part(11, parts[0].c), lead.deps)
    expect(lead.analyzed).toHaveLength(1)
    expect(lead.analyzed[0].images).toHaveLength(3)
    expect(lead.analyzed[0].postText).toBe(parts[0].c)
    const other = fakeDeps({ collectAlbum: album })
    await handleMessage(part(12), other.deps)
    expect(other.analyzed).toHaveLength(0)
    expect(other.calls).toHaveLength(0)              // no "checking", no reply
  })

  test('with no album store the photo is checked alone, as before', async () => {
    const { deps, analyzed } = fakeDeps({ collectAlbum: async () => null })
    await handleMessage(part(21), deps)
    expect(analyzed[0].images).toHaveLength(1)
    expect(analyzed[0].imageBase64).toBe('QUJD')
  })

  test('collectAlbumPart: stores the part, waits, and the lowest message_id leads', async () => {
    const seen: string[] = []
    const rows = [{ message_id: 30, file_id: 'a', caption: null }, { message_id: 31, file_id: 'b', caption: 'текст' },
      { message_id: 32, file_id: 'c', caption: null }, { message_id: 33, file_id: 'd', caption: null }, { message_id: 34, file_id: 'e', caption: null }]
    const fetchImpl = async (u: string, i: RequestInit) => {
      seen.push(`${i.method} ${u.split('/rest/v1/')[1].split('?')[0]}`)
      return { ok: true, json: async () => (i.method === 'GET' ? rows : null) }
    }
    const opts = { url: 'https://x.supabase.co', serviceKey: 'k', fetchImpl, sleep: async () => undefined }
    const lead = await collectAlbumPart({ groupId: 'g', chatId: 1, messageId: 30, fileId: 'a', caption: '' }, opts)
    expect(lead).toEqual({ lead: true, fileIds: ['a', 'b', 'c', 'd'], caption: 'текст', total: 5 })   // at most 4 photos
    const other = await collectAlbumPart({ groupId: 'g', chatId: 1, messageId: 32, fileId: 'c', caption: '' }, opts)
    expect(other?.lead).toBe(false)
    expect(seen.slice(0, 2)).toEqual(['POST tg_album_parts', 'GET tg_album_parts'])
  })

  test('collectAlbumPart: no table or no key -> null (each photo is checked alone)', async () => {
    const fetchImpl = async () => ({ ok: false, json: async () => ({}) })
    expect(await collectAlbumPart({ groupId: 'g', chatId: 1, messageId: 1, fileId: 'a', caption: '' },
      { url: 'https://x.supabase.co', serviceKey: 'k', fetchImpl, sleep: async () => undefined })).toBeNull()
    expect(await collectAlbumPart({ groupId: 'g', chatId: 1, messageId: 1, fileId: 'a', caption: '' },
      { url: '', serviceKey: '' })).toBeNull()
  })
})

// ---- P480: a screenshot without a caption is answered in the language written on it ----
test.describe('reply language from the screenshot (P480)', () => {
  test('no caption: the model is asked to answer in the post language, and the reply follows it', async () => {
    const { deps, analyzed, calls } = fakeDeps({
      analyze: async (input) => { analyzed.push(input); return { ok: true, result: { ...RESULT, reply_lang: 'ru' } } },
    })
    // Telegram app in English, screenshot of a Russian post
    await handleMessage(msg({ photo: [{ file_id: 'p' }], from: { id: 1, language_code: 'en' } }), deps)
    expect(analyzed[0].autoLang).toBe(true)
    expect(analyzed[0].lang).toBe('en')                       // fallback only
    const edit = calls.find(c => c.method === 'editMessageText')!
    expect(edit.body.text).toContain('Выдуман')               // Russian verdict label
  })

  test('a caption in a known language decides as before; no autoLang', async () => {
    const { deps, analyzed } = fakeDeps()
    await handleMessage(msg({ photo: [{ file_id: 'p' }], caption: 'Паёмбар (с) фармуданд: ҳар кӣ пеш аз хоб сураи Ихлосро се бор бихонад' }), deps)
    expect(analyzed[0].autoLang).toBeUndefined()
    expect(analyzed[0].lang).toBe('tj')
  })

  test('an unexpected reply_lang keeps the app language', async () => {
    const { deps, calls } = fakeDeps({ analyze: async () => ({ ok: true, result: { ...RESULT, reply_lang: 'de' } }) })
    await handleMessage(msg({ photo: [{ file_id: 'p' }], from: { id: 1, language_code: 'tg' } }), deps)
    const edit = calls.find(c => c.method === 'editMessageText')!
    expect(edit.body.text).toContain('Сохта')                 // Tajik, the app language
  })
})

