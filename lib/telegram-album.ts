// lib/telegram-album.ts
// P479: Telegram sends an album (2-10 photos picked together) as one update per photo, all with the
// same media_group_id, often to different Vercel instances. Each part is stored in Supabase
// (supabase/migrations/20261211_tg_album_parts.sql); after a short wait the part with the lowest
// message_id is the lead and checks up to MAX_IMAGES photos as ONE post, the others stay quiet.
// Store unavailable (no table, no key, network) -> null, and the caller checks the photo alone.

import { MAX_IMAGES } from '@/lib/analyze'

export type AlbumPart = { groupId: string; chatId: number; messageId: number; fileId: string; caption: string }
export type AlbumResult = { lead: boolean; fileIds: string[]; caption: string; total: number } | null

type FetchLike = (url: string, init: RequestInit) => Promise<{ ok: boolean; json(): Promise<any> }>

export const ALBUM_WAIT_MS = 2500

export async function collectAlbumPart(
  part: AlbumPart,
  opts: { url?: string; serviceKey?: string; fetchImpl?: FetchLike; waitMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<AlbumResult> {
  const url = (opts.url ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, '')
  const key = opts.serviceKey ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  const doFetch: FetchLike = opts.fetchImpl ?? ((u, i) => fetch(u, i))
  const sleep = opts.sleep ?? (ms => new Promise<void>(r => setTimeout(r, ms)))
  const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
  try {
    const put = await doFetch(`${url}/rest/v1/tg_album_parts`, {
      method: 'POST',
      headers: { ...headers, Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({
        media_group_id: part.groupId, chat_id: part.chatId, message_id: part.messageId,
        file_id: part.fileId, caption: part.caption || null,
      }),
      signal: AbortSignal.timeout(3000),
    })
    if (!put.ok) return null
    await sleep(opts.waitMs ?? ALBUM_WAIT_MS)
    const q = `media_group_id=eq.${encodeURIComponent(part.groupId)}&chat_id=eq.${part.chatId}` +
      '&select=message_id,file_id,caption&order=message_id.asc'
    const got = await doFetch(`${url}/rest/v1/tg_album_parts?${q}`, { method: 'GET', headers, signal: AbortSignal.timeout(3000) })
    if (!got.ok) return null
    const rows: { message_id: number; file_id: string; caption: string | null }[] = await got.json()
    if (!Array.isArray(rows) || !rows.length) return null
    const lead = Number(rows[0].message_id) === part.messageId
    if (lead) {
      // housekeeping: parts older than a day are of no use to anyone
      const old = new Date(Date.now() - 86_400_000).toISOString()
      doFetch(`${url}/rest/v1/tg_album_parts?created_at=lt.${old}`, { method: 'DELETE', headers }).catch(() => undefined)
    }
    return {
      lead,
      fileIds: rows.slice(0, MAX_IMAGES).map(r => r.file_id),
      caption: rows.find(r => r.caption)?.caption || '',
      total: rows.length,
    }
  } catch {
    return null
  }
}