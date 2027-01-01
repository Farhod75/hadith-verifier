'use client'

import { useState, useRef, useEffect, type FormEvent } from 'react'
import { t, getDir, APP_LANGUAGES, type AppLang } from '@/lib/i18n'
import SpeechInput from '@/components/SpeechInput'
import TTSPlayer from '@/components/TTSPlayer'
import InstallButton from '@/components/InstallButton'
import { sharedText } from '@/lib/share'
import { tagLabel } from '@/lib/tag-labels'

type ReplyLang = 'en' | 'uz' | 'ar' | 'ru' | 'tj'
type Tab = 'analyze' | 'dua' | 'sources' | 'admin' | 'search'
type Verdict = 'fabricated' | 'weak' | 'authentic' | 'unclear' | 'no_hadith'

interface Reference { source: string; description: string; url: string; authority: string }
interface AnalysisResult {
  extracted_text?: string; verdict: Verdict; confidence: string; claim_summary: string
  seerah_context?: string
  red_flags: string[]; analysis: string; authentic_alternative: string
  references: Reference[]; suggested_comment: string
}
interface DuaResult {
  extracted_text?: string; dua_identified: string; status: 'correct' | 'has_errors' | 'unknown_dua'
  errors_found: string[]; corrected_arabic: string
  transliterations: { latin_uz: string; cyrillic_uz: string; cyrillic_ru: string; english: string }
  translation: { uz: string; ru: string; en: string }
  source: { name: string; reference: string; url: string; grade: string }
  suggested_comment: { uz_latin: string; uz_cyrillic: string; ru: string; en: string }
}
interface QueueItem {
  id: string; post_text: string; verdict: string; confidence: string
  claim_summary: string; suggested_comment: string; lang: string
  created_at: string; severity: string; red_flags: string[]
}

const EXAMPLES = {
  uz: `Мусулмонлар диққат билан эшитинг\nРасул (с.а.в) айтдилар:\n1. Ким ухлашдан олдин 4 марта Сура Фотиҳа ўқиса, 4000 кун садақа қилган савоби ёзилади.\n2. Ким ухлашдан олдин 3 марта Сура Ихлос ўқиса, бир марта Қуръонни хатм қилган савобини олади.\nБу видеони улашиб, бошқаларга ҳам билиш имконини яратиб беринг.`,
  chain: `URGENT SHARE: Prophet ﷺ said whoever reads this dua 7 times and shares with 10 people tonight, Allah will forgive all their sins. Don't break the chain! 🕌`,
  authentic: `The Messenger of Allah ﷺ said: "Whoever prays Fajr and Asr will enter Paradise." — Sahih al-Bukhari 574`
}
const DUA_EXAMPLES = {
  wrong: `اللهم أغنني بفضلك عمّن سواك و بحَلَالَك عن حَرَامِك\nАллагьумма агъними би фадлика 'амман сивак ва би хIалалика 'ан хIарамик`,
  arabic_only: `رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ`,
  transliteration: `Subhanakallahumma wa bihamdika wa tabarakasmuka wa ta'ala jadduka wa la ilaha ghairuk`,
}

const VERDICT_STYLE = {
  fabricated: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', badge: 'bg-red-100 text-red-800' },
  weak:       { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', badge: 'bg-amber-100 text-amber-800' },
  authentic:  { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-100 text-green-800' },
  unclear:    { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', badge: 'bg-gray-100 text-gray-700' },
  no_hadith:  { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', badge: 'bg-gray-100 text-gray-700' },
}
const SEVERITY_STYLE = {
  CRITICAL: { badge: 'bg-red-600 text-white', icon: '🔴' },
  HIGH:     { badge: 'bg-orange-500 text-white', icon: '🟠' },
  MEDIUM:   { badge: 'bg-yellow-400 text-gray-900', icon: '🟡' },
  LOW:      { badge: 'bg-green-500 text-white', icon: '🟢' },
} as const
const TIER_STYLE = {
  tier1: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-800' },
  tier2: { dot: 'bg-blue-500',   badge: 'bg-blue-50 text-blue-800' },
  tier3: { dot: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-800' },
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
      className="text-xs px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
    >
      {copied ? '✓' : label}
    </button>
  )
}

const MAX_SCREENSHOTS = 4   // P475: matches MAX_IMAGES in lib/analyze.ts

export default function Home() {
  const [appLang, setAppLang]           = useState<AppLang>('en')
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [tab, setTab]                   = useState<Tab>('analyze')
  const [replyLang, setReplyLang]       = useState<ReplyLang>('en')
  const [postText, setPostText]         = useState('')
  const [emptyTry, setEmptyTry]         = useState(false)
  const [images, setImages]               = useState<File[]>([])     // P475: 1-4 screenshots of one post
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const image = images.length > 0
  const [loading, setLoading]           = useState(false)
  const [result, setResult]             = useState<AnalysisResult | null>(null)
  const [duaText, setDuaText]           = useState('')
  const [duaImage, setDuaImage]         = useState<File | null>(null)
  const [duaImagePreview, setDuaImagePreview] = useState('')
  const [duaLoading, setDuaLoading]     = useState(false)
  const [duaResult, setDuaResult]       = useState<DuaResult | null>(null)
  const [queue, setQueue]               = useState<QueueItem[]>([])
  const [queueLoading, setQueueLoading] = useState(false)
  // P364: the queue is behind an admin session. 'unknown' until the first fetch
  // answers; 'out' shows the password form instead of the queue.
  const [adminState, setAdminState]     = useState<'unknown' | 'in' | 'out'>('unknown')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminError, setAdminError]     = useState('')
  const [adminBusy, setAdminBusy]       = useState(false)
  const [stats, setStats]               = useState({ total: 0, fabricated: 0, authentic: 0 })
  const [searchQuery, setSearchQuery]   = useState('')
  const [searchTag, setSearchTag]       = useState('')
  const [searchGrade, setSearchGrade]   = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchDone, setSearchDone]     = useState(false)
  const fileInputRef    = useRef<HTMLInputElement>(null)
  const duaFileInputRef = useRef<HTMLInputElement>(null)
  const tr  = t(appLang)
  // P463: Speak button and its messages in the UI language
  const speechLabels = { speak: tr.speakBtn, stop: tr.stopBtn, speakTitle: tr.speakTitle, stopTitle: tr.stopTitle, denied: tr.micDenied, noSpeech: tr.micNoSpeech, network: tr.micNetwork }
  const dir = getDir(appLang)

  useEffect(() => { if (tab === 'admin') fetchQueue() }, [tab])

  // P396: Android's Share menu opens the installed app at /?title=&text=&url= (app/manifest.ts
  // share_target). Put what was shared into the post box, then drop it from the address bar so a
  // reload does not bring it back. Nothing is analysed until the user presses the button.
  // P457: the admin queue is the operator's tool, not a user feature. Its tab is shown only when
  // the page is opened with ?admin (hadithverifier.com/?admin=1), so a store reviewer or a visitor
  // never meets a password wall. The API still refuses without an admin session (P364).
  const [showAdmin, setShowAdmin] = useState(false)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('admin')) { setShowAdmin(true); setTab('admin') }
  }, [])

  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const shared = sharedText(p.get('title'), p.get('text'), p.get('url'))
    if (!shared) return
    setTab('analyze'); clearImages(); setPostText(shared)
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  // Auto-sync replyLang when user switches app language
  // Maps appLang (6 codes) → replyLang (4 codes: en/uz/ar/ru)
  useEffect(() => {
    if (appLang === 'uz_latin' || appLang === 'uz_cyrillic') setReplyLang('uz')
    else if (appLang === 'ru') setReplyLang('ru')
    else if (appLang === 'ar') setReplyLang('en') // P461: no Arabic reply option; Arabic UI replies in English
    else if (appLang === 'tj') setReplyLang('tj') // Tajik → Russian TTS fallback
    else setReplyLang('en')
  }, [appLang])

  const currentLang = APP_LANGUAGES.find(l => l.code === appLang)!

  async function fetchQueue() {
    setQueueLoading(true)
    try {
      const r = await fetch('/api/queue')
      if (r.status === 401 || r.status === 403) { setAdminState('out'); setQueue([]) }
      else {
        const body = await r.json()
        setQueue(Array.isArray(body) ? body : [])
        setAdminState('in')
      }
    } catch { setQueue([]) }
    setQueueLoading(false)
  }

  async function adminSignIn(e: FormEvent) {
    e.preventDefault()
    if (!adminPassword || adminBusy) return
    setAdminBusy(true); setAdminError('')
    try {
      const r = await fetch('/api/admin/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      })
      if (r.ok) { setAdminPassword(''); await fetchQueue() }
      else setAdminError(r.status === 503 ? tr.adminNotConfigured : tr.adminWrongPassword)
    } catch { setAdminError(tr.adminWrongPassword) }
    setAdminBusy(false)
  }

  async function adminSignOut() {
    try { await fetch('/api/admin/logout', { method: 'POST' }) } catch { /* cookie expires anyway */ }
    setQueue([]); setAdminState('out')
  }

  async function searchHadiths() {
    if (!searchQuery.trim() && !searchTag) return
    setSearchLoading(true)
    setSearchDone(false)
    setSearchResults([])
    try {
      const params = new URLSearchParams()
      if (searchQuery.trim()) params.set('q', searchQuery.trim())
      if (searchTag)          params.set('tag', searchTag)
      if (searchGrade)        params.set('grade', searchGrade)
      params.set('lang', appLang)    // ✅ appLang = actual UI language user selected
      const res  = await fetch(`/api/search?${params}`)
      const data = await res.json()
      setSearchResults(Array.isArray(data) ? data : [])
    } catch {
      setSearchResults([])
    }
    setSearchLoading(false)
    setSearchDone(true)
  }

  function handleImageSelect(file: File, isDua = false) {
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = e => {
      const src = e.target?.result as string
      if (isDua) { setDuaImage(file); setDuaImagePreview(src) }
    }
    reader.readAsDataURL(file)
  }

  function clearImages() { setImages([]); setImagePreviews([]) }

  // P475: phone screenshots are 1-4 MB each and Vercel refuses a request body over 4.5 MB,
  // so each screenshot is scaled to <= 1600 px and re-encoded as JPEG before it is added.
  async function shrinkImage(file: File): Promise<{ file: File; src: string }> {
    const src = await new Promise<string>((ok, bad) => {
      const r = new FileReader(); r.onload = e => ok(e.target?.result as string); r.onerror = bad; r.readAsDataURL(file)
    })
    try {
      const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = src })
      const k = Math.min(1, 1600 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      const blob = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', 0.85))
      if (!blob || blob.size >= file.size) return { file, src }
      return { file: new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }), src: c.toDataURL('image/jpeg', 0.85) }
    } catch { return { file, src } }
  }

  async function addImages(list: FileList | File[]) {
    const picked = Array.from(list).filter(f => f.type.startsWith('image/') && f.size <= 20 * 1024 * 1024)
    const room = MAX_SCREENSHOTS - images.length
    if (room <= 0 || !picked.length) return
    const done = await Promise.all(picked.slice(0, room).map(shrinkImage))
    setImages(p => [...p, ...done.map(d => d.file)].slice(0, MAX_SCREENSHOTS))
    setImagePreviews(p => [...p, ...done.map(d => d.src)].slice(0, MAX_SCREENSHOTS))
  }

  function removeImageAt(i: number) {
    setImages(p => p.filter((_, j) => j !== i)); setImagePreviews(p => p.filter((_, j) => j !== i))
  }

  async function analyze() {
    if (!postText.trim() && !image) { setEmptyTry(true); return }
    setEmptyTry(false)
    setLoading(true); setResult(null)
    try {
      let res
      if (image) {
        const fd = new FormData()
        images.forEach(f => fd.append('image', f)); fd.append('lang', replyLang)
        if (postText.trim()) fd.append('postText', postText)
        res = await fetch('/api/analyze', { method: 'POST', body: fd })
      } else {
        res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ postText, lang: replyLang })
        })
      }
      const data = await res.json()
      if (data.error) { alert(data.error); setLoading(false); return }   // P396: the spinner stayed on
      setResult(data)
      setStats(p => ({
        total:      p.total + 1,
        fabricated: p.fabricated + (['fabricated','weak'].includes(data.verdict) ? 1 : 0),
        authentic:  p.authentic  + (data.verdict === 'authentic' ? 1 : 0)
      }))
    } catch { alert('Analysis failed.') }
    setLoading(false)
  }

  async function analyzeDua() {
    if (!duaText.trim() && !duaImage) return
    setDuaLoading(true); setDuaResult(null)
    try {
      let res
      if (duaImage) {
        const fd = new FormData()
        fd.append('image', duaImage)
        if (duaText.trim()) fd.append('duaText', duaText)
        res = await fetch('/api/dua', { method: 'POST', body: fd })
      } else {
        res = await fetch('/api/dua', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ duaText })
        })
      }
      const data = await res.json()
      if (data.error) { alert(data.error); setDuaLoading(false); return }
      setDuaResult(data)
    } catch { alert('Analysis failed.') }
    setDuaLoading(false)
  }

  const vs = result ? VERDICT_STYLE[result.verdict] : null
  const verdictLabel = result ? {
    fabricated: tr.verdictFabricated, weak: tr.verdictWeak,
    authentic: tr.verdictAuthentic, unclear: tr.verdictUnclear, no_hadith: tr.verdictNoHadith
  }[result.verdict] : ''

  const duaStatusStyle = {
    correct:     { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-100 text-green-800', label: tr.duaCorrect },
    has_errors:  { bg: 'bg-red-50',   border: 'border-red-200',   text: 'text-red-800',   badge: 'bg-red-100 text-red-800',   label: tr.duaHasErrors },
    unknown_dua: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', badge: 'bg-amber-100 text-amber-800', label: tr.duaUnknown },
  }

  return (
    <div className="min-h-screen bg-gray-50" dir={dir}>

      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center text-white text-lg flex-shrink-0">☽</div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-gray-900">{tr.appName}</h1>
            <p className="text-xs text-gray-500 truncate">{tr.appSubtitle}</p>
          </div>
          <div className="relative flex-shrink-0">
            <button onClick={() => setShowLangMenu(!showLangMenu)}
              aria-haspopup="true" aria-expanded={showLangMenu}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-sm hover:bg-gray-50">
              <span className="text-xs font-bold text-gray-600">{currentLang.flag}</span>
              <span className="text-gray-700">{currentLang.label}</span>
              <span className="text-gray-400 text-xs">▾</span>
            </button>
            {showLangMenu && (
              <div data-testid="lang-menu" className="absolute right-0 top-10 bg-white border border-gray-200 rounded-xl shadow-lg z-50 min-w-44 overflow-hidden">
                {APP_LANGUAGES.map(lang => (
                  <button key={lang.code} onClick={() => { setAppLang(lang.code); setShowLangMenu(false) }}
                    className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-gray-50 text-left ${appLang === lang.code ? 'bg-emerald-50 text-emerald-700 font-medium' : 'text-gray-700'}`}>
                    <span className="text-xs font-bold text-gray-500">{lang.flag}</span><span>{lang.label}</span>
                    {appLang === lang.code && <span className="ml-auto text-emerald-600">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="hidden sm:flex gap-3 text-center flex-shrink-0">
            <div><div className="text-lg font-semibold text-gray-900">{stats.total}</div><div className="text-xs text-gray-500">{tr.statChecked}</div></div>
            <div><div className="text-lg font-semibold text-red-700">{stats.fabricated}</div><div className="text-xs text-gray-500">{tr.statFlagged}</div></div>
            <div><div className="text-lg font-semibold text-green-700">{stats.authentic}</div><div className="text-xs text-gray-500">{tr.statAuthentic}</div></div>
          </div>
        </div>
        <InstallButton label={tr.installApp} />
      </header>
        {/* HadithReels cross-link banner */}
        <div className="bg-emerald-800 text-white text-xs text-center py-1.5 px-4">
          ✨{' '}
          <a href="https://hadithreels.com" target="_blank" rel="noopener noreferrer"
            className="underline font-medium hover:text-emerald-200">
            HadithReels.com
          </a>
          {' '}— Authentic hadith stories as animated reels · Adults &amp; Kids
        </div>
      <main className="max-w-3xl mx-auto px-4 py-6">

        {/* TABS */}
        {/* P464: 2x2 grid on phones so every tab (Search included) is visible in every language; a row from sm up */}
        <div className="grid grid-cols-2 gap-x-1 mb-6 border-b border-gray-200 sm:flex sm:gap-1" data-testid="tabs">
          {([
            { key: 'analyze', label: tr.tabAnalyze },
            { key: 'dua',     label: tr.tabDua },
            { key: 'sources', label: tr.tabSources },
            { key: 'admin',   label: tr.tabAdmin + (queue.length ? ` (${queue.length})` : '') },
            { key: 'search',  label: `🔍 ${tr.tabSearch || 'Search'}` },
          ] as { key: Tab; label: string }[]).filter(t => t.key !== 'admin' || showAdmin).map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-3 sm:px-4 py-2 text-sm whitespace-nowrap truncate text-center sm:text-left border-b-2 -mb-px transition-colors ${tab === key ? 'border-emerald-600 text-emerald-700 font-semibold' : 'border-transparent text-gray-600 hover:text-emerald-700'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* ANALYZE TAB */}
        {tab === 'analyze' && (
          <div className="space-y-4">
            <p className="text-sm text-gray-700" dir="auto">{tr.intro}</p>
            <div className="bg-white rounded-xl border border-emerald-200 shadow-sm p-4">
              <div className="flex gap-2 mb-3">
                <button onClick={clearImages}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${!image ? 'bg-emerald-600 border-emerald-600 text-white font-medium' : 'border-gray-300 text-gray-600'}`}>
                  {tr.pasteText}
                </button>
                <button onClick={() => fileInputRef.current?.click()}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${image ? 'bg-emerald-600 border-emerald-600 text-white font-medium' : 'border-gray-300 text-gray-600'}`}>
                  {tr.uploadScreenshot}
                </button>
              </div>
              {!image ? (
                <>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{tr.pastePostContent}</div>
                  <textarea value={postText} onChange={e => { setPostText(e.target.value); setEmptyTry(false) }}
                    placeholder={tr.postPlaceholder}
                    className={`w-full min-h-28 text-sm border-2 rounded-lg p-3 resize-y focus:outline-none focus:border-emerald-600 bg-white placeholder:text-gray-500 ${emptyTry ? 'border-red-400' : 'border-emerald-200'}`}
                    dir="auto" />
                  {emptyTry && <p data-testid="empty-hint" className="text-xs text-red-600 mt-1" dir="auto">{tr.emptyHint}</p>}
                  <div className="mt-2">
                    <SpeechInput labels={speechLabels} lang={replyLang} disabled={loading}
                      onTranscript={async (transcript) => {
                        setPostText(prev => prev ? prev + ' ' + transcript : transcript)
                        try {
                          const res = await fetch('/api/voice-intent', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ transcript, lang: replyLang })
                          })
                          const intent = await res.json()
                          if (intent.intent === 'find_dua' || intent.intent === 'verify_dua') {
                            setTab('dua'); setDuaText(intent.raw_text || transcript)
                          } else if (intent.intent === 'verify_hadith') {
                            setTimeout(() => analyze(), 300)
                          }
                        } catch { /* silent */ }
                      }}
                    />
                  </div>
                  <div onClick={() => fileInputRef.current?.click()}
                    className="mt-2 border-2 border-dashed rounded-lg p-3 text-center cursor-pointer border-gray-200 hover:border-gray-300">
                    <div className="text-xs text-gray-400">{tr.dragDrop}</div>
                  </div>
                  <div className="flex gap-2 mt-2 flex-wrap items-center">
                    <span className="text-xs text-gray-400">{tr.tryLabel}</span>
                    <button onClick={() => setPostText(EXAMPLES.uz)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleFabricated}</button>
                    <button onClick={() => setPostText(EXAMPLES.chain)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleChain}</button>
                    <button onClick={() => setPostText(EXAMPLES.authentic)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleAuthentic}</button>
                  </div>
                </>
              ) : (
                <div>
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Screenshot — Claude Vision</div>
                  <p className="text-xs text-gray-500 mb-2" dir="auto">{tr.screenshotsHint}</p>
                  <div data-testid="screenshot-grid" className="grid grid-cols-2 gap-2">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="relative">
                        <img src={src} alt={`Screenshot ${i + 1}`} className="w-full h-40 object-contain rounded-lg border border-gray-200 bg-gray-50" />
                        <span className="absolute top-1 left-1 bg-emerald-600 text-white text-xs px-1.5 rounded">{i + 1}</span>
                        <button onClick={() => removeImageAt(i)}
                          className="absolute top-1 right-1 bg-red-100 text-red-700 text-xs px-2 py-1 rounded">{tr.removeImage}</button>
                      </div>
                    ))}
                    {images.length < MAX_SCREENSHOTS && (
                      <button data-testid="add-screenshot" onClick={() => fileInputRef.current?.click()}
                        className="h-40 border-2 border-dashed rounded-lg text-sm text-gray-500 border-gray-300 hover:border-emerald-400">{tr.addScreenshot}</button>
                    )}
                  </div>
                  <textarea value={postText} onChange={e => setPostText(e.target.value)}
                    placeholder={tr.extraTextPlaceholder}
                    className="w-full min-h-16 mt-2 text-sm border-2 rounded-lg p-2 resize-y focus:outline-none focus:border-emerald-600 border-emerald-200 placeholder:text-gray-500"
                    dir="auto" />
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
                aria-label="Upload screenshot for analysis" aria-hidden="true"
                onChange={e => { if (e.target.files?.length) addImages(e.target.files); e.target.value = '' }} />
              <div className="flex gap-2 mt-3 items-center flex-wrap">
                <button data-testid="analyze-button" onClick={analyze} disabled={loading}
                  className="bg-emerald-600 text-white text-sm px-6 py-2.5 rounded-lg font-semibold shadow-sm hover:bg-emerald-700 disabled:opacity-60 flex items-center gap-2">
                  {loading
                    ? <><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />{image ? tr.readingImage : tr.analyzing}</>
                    : image ? tr.analyzeScreenshot : tr.analyzePost}
                </button>
                <button onClick={() => { setPostText(''); setResult(null); clearImages() }}
                  className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">{tr.clear}</button>
                <div className="ml-auto flex gap-1 items-center">
                  <span className="text-xs text-gray-400 mr-1">{tr.replyIn}</span>
                  {(['en', 'uz', 'ru', 'tj'] as ReplyLang[]).map(l => ( /* P461: AR removed from Reply in */
                    <button key={l} onClick={() => setReplyLang(l)}
                      className={`text-xs px-3 py-1 rounded-full border ${replyLang === l ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-300 text-gray-600'}`}>
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {result && vs && (
              <div className="space-y-3">
                {result.extracted_text && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-2">{tr.extractedFromScreenshot}</div>
                    <div className="text-sm text-blue-800">{result.extracted_text}</div>
                  </div>
                )}
                <div className={`rounded-xl border p-4 ${vs.bg} ${vs.border}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${vs.badge}`}>{verdictLabel}</span>
                    <span className="text-xs text-gray-500">
                      {result.confidence === 'high' ? tr.highConfidence : result.confidence === 'medium' ? tr.mediumConfidence : tr.lowConfidence}
                    </span>
                  </div>
                  <div className={`font-medium mb-2 ${vs.text}`}>{result.claim_summary}</div>
                  <div className={`text-sm leading-relaxed ${vs.text}`}>{result.analysis}</div>
                  <div className="mt-3 pt-3 border-t border-black/5">
                    <TTSPlayer text={result.analysis} lang={replyLang} label={tr.listenAnalysis} />
                  </div>
                  {result.red_flags?.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-medium uppercase tracking-wide mb-1 opacity-70">{tr.redFlagsDetected}</div>
                      {result.red_flags.map((f, i) => (
                        <div key={i} className="flex gap-2 text-xs mb-1"><span>◆</span><span>{f}</span></div>
                      ))}
                    </div>
                  )}
                </div>
                {result.authentic_alternative && (
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{tr.authenticScholarshipSays}</div>
                    <div className="text-sm text-gray-700 mb-3">{result.authentic_alternative}</div>
                    {result.references?.length > 0 && (
                      <>
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{tr.verifiedSources}</div>
                        {result.references.map((ref, i) => {
                          const ts = TIER_STYLE[ref.authority as keyof typeof TIER_STYLE] || TIER_STYLE.tier3
                          return (
                            <div key={i} className="flex gap-2 py-2 border-b border-gray-100 last:border-0">
                              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${ts.dot}`} />
                              <div>
                                <span className="text-xs font-medium">{ref.source}</span>
                                <span className={`text-xs ml-2 px-2 py-0.5 rounded-full ${ts.badge}`}>{ref.authority}</span>
                                <div className="text-xs text-gray-500 mt-0.5">{ref.description}</div>
                                {ref.url && <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-600 hover:underline break-all">{ref.url}</a>}
                              </div>
                            </div>
                          )
                        })}
                      </>
                    )}
                  </div>
                )}
                {/* P390: the generated "Story behind this hadith" card (labelled Ar-Raheeq Al-Makhtum,
                    a book the model never saw) is gone. Sourced explanations live on hadithreels.com. */}
                {result.suggested_comment && (
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">{tr.readyToPost} ({replyLang.toUpperCase()})</div>
                    <div className="bg-gray-50 rounded-lg p-3 text-sm leading-relaxed whitespace-pre-wrap" dir="auto">{result.suggested_comment}</div>
                    <div className="mt-3">
                      <TTSPlayer text={result.suggested_comment} lang={replyLang} label={tr.listenComment} />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <CopyButton text={result.suggested_comment} label={tr.copyComment} />
                      {showAdmin && ['fabricated','weak'].includes(result.verdict) && (
                        <button onClick={() => setTab('admin')}
                          className="text-sm px-4 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">{tr.viewInAdminQueue}</button>
                      )}
                    </div>
                  </div>
                )}
                {/* P396: not a fatwa - the competitors say it, and it is true */}
                <p data-testid="not-fatwa" className="text-xs text-gray-400 text-center px-2" dir="auto">{tr.notFatwa}</p>
              </div>
            )}
          </div>
        )}

        {/* DUA CORRECTOR TAB */}
        {tab === 'dua' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{tr.duaCorrectorTitle}</div>
              <div className="text-xs text-gray-400 mb-3">{tr.duaCorrectorSubtitle}</div>
              <div className="flex gap-2 mb-3">
                <button onClick={() => { setDuaImage(null); setDuaImagePreview('') }}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${!duaImagePreview ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-medium' : 'border-gray-200 text-gray-500'}`}>
                  {tr.pasteText}
                </button>
                <button onClick={() => duaFileInputRef.current?.click()}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${duaImagePreview ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-medium' : 'border-gray-200 text-gray-500'}`}>
                  {tr.uploadScreenshot}
                </button>
              </div>
              {!duaImagePreview ? (
                <>
                  <textarea value={duaText} onChange={e => setDuaText(e.target.value)} placeholder={tr.duaPlaceholder}
                    className="w-full min-h-28 text-sm border border-gray-200 rounded-lg p-3 resize-y focus:outline-none focus:border-emerald-500 bg-gray-50" dir="auto" />
                  <div className="mt-2">
                    <SpeechInput labels={speechLabels} lang="ar" disabled={duaLoading}
                      onTranscript={transcript => setDuaText(prev => prev ? prev + ' ' + transcript : transcript)} />
                  </div>
                  <div className="flex gap-2 mt-2 flex-wrap items-center">
                    <span className="text-xs text-gray-400">{tr.tryLabel}</span>
                    <button onClick={() => setDuaText(DUA_EXAMPLES.wrong)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleWrongOrder}</button>
                    <button onClick={() => setDuaText(DUA_EXAMPLES.arabic_only)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleArabicOnly}</button>
                    <button onClick={() => setDuaText(DUA_EXAMPLES.transliteration)} className="text-xs px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100">{tr.exampleTransliteration}</button>
                  </div>
                </>
              ) : (
                <div className="relative">
                  <img src={duaImagePreview} alt="Screenshot" className="w-full max-h-64 object-contain rounded-lg border border-gray-200 bg-gray-50" />
                  <button onClick={() => { setDuaImage(null); setDuaImagePreview('') }}
                    className="absolute top-2 right-2 bg-red-100 text-red-700 text-xs px-2 py-1 rounded">{tr.removeImage}</button>
                </div>
              )}
              <input ref={duaFileInputRef} type="file" accept="image/*" className="hidden"
                aria-label="Upload screenshot for dua analysis" aria-hidden="true"
                onChange={e => { if (e.target.files?.[0]) handleImageSelect(e.target.files[0], true) }} />
              <div className="flex gap-2 mt-3">
                <button onClick={analyzeDua} disabled={duaLoading || (!duaText.trim() && !duaImage)}
                  className="bg-emerald-700 text-white text-sm px-5 py-2 rounded-lg font-medium hover:bg-emerald-800 disabled:opacity-40 flex items-center gap-2">
                  {duaLoading ? <><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />{tr.checking}</> : tr.checkDua}
                </button>
                <button onClick={() => { setDuaText(''); setDuaResult(null); setDuaImage(null); setDuaImagePreview('') }}
                  className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">{tr.clear}</button>
              </div>
            </div>

            {duaResult && (() => {
              const ds = duaStatusStyle[duaResult.status]
              return (
                <div className="space-y-3">
                  {duaResult.extracted_text && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <div className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-2">{tr.extractedFromScreenshot}</div>
                      <div className="text-sm text-blue-800">{duaResult.extracted_text}</div>
                    </div>
                  )}
                  <div className={`rounded-xl border p-4 ${ds.bg} ${ds.border}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${ds.badge}`}>{ds.label}</span>
                      {duaResult.dua_identified && <span className="text-xs text-gray-500">{duaResult.dua_identified}</span>}
                    </div>
                    {duaResult.errors_found?.length > 0 && (
                      <div>
                        <div className="text-xs font-medium uppercase tracking-wide mb-1 opacity-70">{tr.errorsFound}</div>
                        {duaResult.errors_found.map((e, i) => (
                          <div key={i} className="flex gap-2 text-xs mb-1"><span>◆</span><span>{e}</span></div>
                        ))}
                      </div>
                    )}
                  </div>
                  {duaResult.corrected_arabic && (
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">{tr.correctArabic}</div>
                      <div className="text-2xl text-right leading-loose text-gray-900 p-3 bg-gray-50 rounded-lg" dir="rtl">{duaResult.corrected_arabic}</div>
                      <div className="mt-3"><TTSPlayer text={duaResult.corrected_arabic} lang="ar" label={tr.listenArabic} /></div>
                      <div className="mt-3 flex justify-end"><CopyButton text={duaResult.corrected_arabic} label={tr.copyArabic} /></div>
                      {duaResult.source?.url && (
                        <div className="mt-3 text-xs text-gray-500">
                          {tr.source}: <a href={duaResult.source.url} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">{duaResult.source.name} — {duaResult.source.reference}</a>
                          {duaResult.source.grade && <span className="ml-2 px-2 py-0.5 bg-green-50 text-green-700 rounded-full">{duaResult.source.grade}</span>}
                        </div>
                      )}
                    </div>
                  )}
                  {duaResult.transliterations && (
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">{tr.transliterations}</div>
                      <div className="space-y-3">
                        {[
                          { key: 'latin_uz',    label: "🇺🇿 Uzbek Latin",   desc: "Yosh avlod uchun" },
                          { key: 'cyrillic_uz', label: '🇺🇿 Ўзбек Кирилл', desc: "Кекса авлод учун (50+)" },
                          { key: 'cyrillic_ru', label: '🇷🇺 Русский',       desc: "" },
                          { key: 'english',     label: '🇬🇧 English',       desc: "" },
                        ].map(({ key, label, desc }) => {
                          const text = duaResult.transliterations[key as keyof typeof duaResult.transliterations]
                          if (!text) return null
                          return (
                            <div key={key} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                              <div className="flex items-center justify-between mb-1">
                                <div><span className="text-xs font-medium text-gray-700">{label}</span>{desc && <span className="text-xs text-gray-400 ml-2">{desc}</span>}</div>
                                <CopyButton text={text} label={tr.copyBtn} />
                              </div>
                              <div className="text-sm text-gray-800 leading-relaxed">{text}</div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {duaResult.translation && (
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">{tr.meaning}</div>
                      <div className="space-y-2">
                        {[{ key: 'uz', label: '🇺🇿 Oʻzbek' }, { key: 'ru', label: '🇷🇺 Русский' }, { key: 'en', label: '🇬🇧 English' }].map(({ key, label }) => {
                          const text = duaResult.translation[key as keyof typeof duaResult.translation]
                          if (!text) return null
                          return (
                            <div key={key} className="flex gap-2 py-2 border-b border-gray-100 last:border-0">
                              <span className="text-xs font-medium text-gray-500 w-20 flex-shrink-0">{label}</span>
                              <span className="text-sm text-gray-700">{text}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  {duaResult.suggested_comment && (
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                      <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">{tr.correctionComments}</div>
                      <div className="space-y-3">
                        {[
                          { key: 'uz_latin',    label: "🇺🇿 O'zbek Latin" },
                          { key: 'uz_cyrillic', label: '🇺🇿 Ўзбек Кирилл' },
                          { key: 'ru',          label: '🇷🇺 Русский' },
                          { key: 'en',          label: '🇬🇧 English' },
                        ].map(({ key, label }) => {
                          const text = duaResult.suggested_comment[key as keyof typeof duaResult.suggested_comment]
                          if (!text) return null
                          return (
                            <div key={key} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-gray-600">{label}</span>
                                <CopyButton text={text} label={tr.copyBtn} />
                              </div>
                              <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap" dir="auto">{text}</div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        )}

        {/* SOURCES TAB */}
        {tab === 'sources' && (
          <div className="space-y-4">
            {[
              { tier: tr.tier1Title, sources: [
                { name: 'Dorar.net (الدرر السنية)', desc: '520,000+ hadiths, narrator biographies. JSON API.', url: 'https://dorar.net' },
                { name: 'Sunnah.com', desc: 'Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasai, Ibn Majah, Muwatta, Ahmad, Darimi.', url: 'https://sunnah.com' },
                { name: 'HadeethEnc.com', desc: 'Authenticated hadiths. Free API. Uzbek included.', url: 'https://hadeethenc.com' },
              ]},
              { tier: tr.tier2Title, sources: [
                { name: 'IslamQA.info', desc: 'Sheikh Saleh Al-Munajjid. 200,000+ fatwas.', url: 'https://islamqa.info' },
                { name: 'IslamWeb.net', desc: 'Full takhrij: sanad, matn, narrator biography.', url: 'https://islamweb.net' },
                { name: 'Yaqeen Institute', desc: 'Peer-reviewed Islamic scholarship.', url: 'https://yaqeeninstitute.org' },
                { name: 'HadithAnswers.com', desc: 'Specific narrations answered by hadith specialists (Moulana Muhammad Abasoomar), since 2014.', url: 'https://hadithanswers.com' },
                { name: 'Islamhouse.com', desc: 'Uzbek, Russian, Arabic, 100+ languages.', url: 'https://islamhouse.com' },
              ]},
              { tier: tr.tier3Title, sources: [
                { name: 'HadithAPI.com', desc: 'Free REST API.', url: 'https://hadithapi.com' },
                { name: 'AboutIslam.net', desc: 'Scholar Q&A.', url: 'https://aboutislam.net' },
                { name: 'AlSunnah.com', desc: 'Full Kutub al-Sittah.', url: 'https://alsunnah.com' },
              ]},
            ].map(section => (
              <div key={section.tier} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">{section.tier}</div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {section.sources.map(s => (
                    <div key={s.name} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                      <div className="text-sm font-medium text-gray-800">{s.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{s.desc}</div>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-600 hover:underline mt-1 block">{s.url}</a>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-xs text-gray-400">{tr.sourceAuthorityNote}</div>
              </div>
            ))}
          </div>
        )}

        {/* ADMIN TAB */}
        {tab === 'admin' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {tr.flaggedPostsQueue}
                  {queue.length > 0 && <span className="ml-2 bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{queue.length}</span>}
                </div>
                {adminState === 'in' && (
                  <div className="flex items-center gap-3">
                    <button onClick={fetchQueue} className="text-xs text-emerald-600 hover:underline">{tr.refresh}</button>
                    <button onClick={adminSignOut} data-testid="admin-logout"
                      className="text-xs px-2.5 py-1 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">{tr.adminLogout}</button>
                  </div>
                )}
              </div>
              {adminState === 'out' && !queueLoading && (
                <form onSubmit={adminSignIn} className="py-6 flex flex-col items-center gap-3" data-testid="admin-login">
                  <div className="text-sm text-gray-600">{tr.adminLoginTitle}</div>
                  <input type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)}
                    placeholder={tr.adminPasswordPlaceholder} aria-label={tr.adminPasswordPlaceholder} autoComplete="current-password"
                    className="w-full max-w-xs text-sm px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-emerald-400" />
                  <button type="submit" disabled={adminBusy || !adminPassword}
                    className="text-sm px-4 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50">{tr.adminSignIn}</button>
                  {adminError && <div className="text-xs text-red-600">{adminError}</div>}
                </form>
              )}
              {queueLoading && (
                <div className="flex items-center justify-center py-8 gap-2">
                  <span className="w-4 h-4 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
                  <span className="text-sm text-gray-400">Loading...</span>
                </div>
              )}
              {!queueLoading && adminState === 'in' && queue.length === 0 && (
                <div className="text-sm text-gray-400 py-8 text-center">{tr.noFlaggedPosts}</div>
              )}
              <div className="space-y-3">
                {queue.map(item => {
                  const sev = item.severity || 'MEDIUM'
                  const ss  = SEVERITY_STYLE[sev as keyof typeof SEVERITY_STYLE] || SEVERITY_STYLE.MEDIUM
                  return (
                    <div key={item.id} className="border border-gray-100 rounded-xl p-4 bg-gray-50 hover:bg-white transition-colors">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${ss.badge}`}>{ss.icon} {sev}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${item.verdict === 'fabricated' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{item.verdict}</span>
                        {item.confidence && <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">{item.confidence} confidence</span>}
                        <span className="text-xs text-gray-400 ml-auto">{new Date(item.created_at).toLocaleDateString()} · {item.lang?.toUpperCase()}</span>
                      </div>
                      <div className="text-sm font-medium text-gray-800 mb-2">{item.claim_summary || item.post_text?.slice(0, 120)}</div>
                      {item.red_flags?.length > 0 && (
                        <div className="mb-3">
                          <div className="text-xs text-gray-400 mb-1">Red flags:</div>
                          <div className="flex flex-wrap gap-1">
                            {item.red_flags.slice(0, 3).map((f, i) => (
                              <span key={i} className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full border border-red-100">{f}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {item.suggested_comment && (
                        <div className="text-xs text-gray-500 bg-white rounded-lg p-2 border border-gray-100 mb-3 line-clamp-2" dir="auto">{item.suggested_comment}</div>
                      )}
                      {item.suggested_comment && (
                        <div className="mb-3">
                          <TTSPlayer text={item.suggested_comment} lang={item.lang || 'en'} label={tr.listenComment} />
                        </div>
                      )}
                      <div className="flex gap-2 flex-wrap">
                        <button onClick={() => { navigator.clipboard.writeText(item.suggested_comment); alert(tr.copied) }}
                          className="text-xs px-3 py-1.5 rounded-lg border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 font-medium">
                          📋 {tr.copyBtn}
                        </button>
                        <button onClick={() => alert(tr.reportInstruction)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100">
                          🚩 {tr.reportBtn}
                        </button>
                        <button onClick={async () => {
                            const r = await fetch('/api/queue', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: item.id }) })
                            if (r.status === 401 || r.status === 403) { setQueue([]); setAdminState('out'); return }
                            setQueue(q => q.filter(i => i.id !== item.id))
                          }}
                          className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100">
                          ✓ {tr.dismissBtn}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">{tr.adminPolicy}</div>
          </div>
        )}

        {/* SEARCH TAB — correctly placed inside <main> before closing tag */}
        {tab === 'search' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
                {tr.searchTitle}
              </div>
              <div className="mb-3">
                <input type="text" value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && searchHadiths()}
                  placeholder={tr.searchPlaceholder}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 bg-gray-50" />
                <div className="mt-2">
                  <SpeechInput labels={speechLabels} 
                    lang={appLang === 'uz_cyrillic' || appLang === 'uz_latin' ? 'uz' : 
                          appLang === 'ar' ? 'ar' :
                          appLang === 'ru' ? 'ru' :
                          appLang === 'tj' ? 'tj' : 'en'}
                    disabled={searchLoading}
                    onTranscript={transcript => setSearchQuery(transcript)} />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap mb-3">
                <select value={searchTag} onChange={e => setSearchTag(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:border-emerald-500">
                  <option value="">{tr.searchAllTags}</option>
                  {['salah','fasting','ramadan','zakat','hajj','iman','quran','knowledge',
                    'character','charity','patience','gratitude','taqwa','brotherhood',
                    'family','heart','deeds','intentions','speech','forgiveness'].map(tag => (
                    <option key={tag} value={tag}>{tagLabel(tag, appLang)}</option>
                  ))}
                </select>
                <select value={searchGrade} onChange={e => setSearchGrade(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:border-emerald-500">
                  <option value="">{tr.searchAllGrades}</option>
                  <option value="sahih">{tr.searchGradeSahih}</option>
                  <option value="hasan">{tr.searchGradeHasan}</option>
                  <option value="daif">{tr.searchGradeDaif}</option>
                </select>
                {(searchTag || searchGrade) && (
                  <button onClick={() => { setSearchTag(''); setSearchGrade('') }}
                    className="text-xs px-2 py-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50">
                    {tr.searchClearFilters}
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={searchHadiths}
                  disabled={searchLoading || (!searchQuery.trim() && !searchTag)}
                  className="bg-emerald-700 text-white text-sm px-5 py-2 rounded-lg font-medium hover:bg-emerald-800 disabled:opacity-40 flex items-center gap-2">
                  {searchLoading
                  ? <><span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />{tr.searchBtn}…</>
                  : `🔍 ${tr.searchBtn}`}
                </button>
                <button onClick={() => { setSearchQuery(''); setSearchTag(''); setSearchGrade(''); setSearchResults([]); setSearchDone(false) }}
                  className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
                  {tr.clear}
                </button>
              </div>
              <div className="mt-3">
                <span className="text-xs text-gray-400 mr-2">{tr.searchPopular}</span>
                {['salah','fasting','iman','character','knowledge','taqwa'].map(tag => (
                  <button key={tag} onClick={() => { setSearchTag(tag); setTimeout(searchHadiths, 100) }}
                    className="text-xs px-2 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 mr-1 mb-1">
                    #{tagLabel(tag, appLang)}
                  </button>
                ))}
              </div>
            </div>

            {searchDone && (
              <div className="space-y-3">
                <div className="text-xs text-gray-400">
                  {searchResults.length === 0
                    ? tr.searchNoResults
                    : `${searchResults.length} ${tr.searchFound}`}
                </div>
                {searchResults.map(h => (
                  <div key={h.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-emerald-200 transition-colors">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        h.grade === 'sahih' ? 'bg-green-100 text-green-700' :
                        h.grade === 'hasan' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'}`}>{h.grade}</span>
                      <span className="text-xs text-gray-500">{h.collection}</span>
                      {h.hadith_number && <span className="text-xs text-gray-400">#{h.hadith_number}</span>}
                      <span className="text-xs text-gray-400 ml-auto">{h.narrator}</span>
                    </div>
                    {h.text_arabic && (
                      <div className="text-lg text-right leading-loose text-gray-800 mb-3 p-2 bg-gray-50 rounded-lg" dir="rtl">{h.text_arabic}</div>
                    )}
                    <div className="text-sm text-gray-700 leading-relaxed mb-3">{h.text_display || h.text_english}</div>
                    <div className="mb-3">
                      <TTSPlayer text={h.text_arabic || h.text_english} lang={h.text_arabic ? 'ar' : replyLang} label={tr.searchListen} />
                    </div>
                    {h.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {h.tags.map((tag: string) => (
                          <button key={tag} onClick={() => { setSearchTag(tag); searchHadiths() }}
                            className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100">
                            #{tagLabel(tag, appLang)}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      <CopyButton text={h.text_english || h.text_display} label={tr.copyBtn} />
                      {h.source_url && (
                        <a href={h.source_url} target="_blank" rel="noopener noreferrer"
                          className="text-xs px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                          {tr.searchViewSource} ↗
                        </a>
                      )}
                      <button onClick={() => { setPostText(h.text_english || h.text_display); setTab('analyze') }}
                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
                        {tr.searchVerifyHadith}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* P457: Google Play requires the privacy policy to be reachable inside the app */}
        <footer className="mt-10 mb-4 text-center text-xs text-gray-500">
          <a href="/privacy" data-testid="privacy-link" className="hover:text-emerald-700 underline">Privacy</a>
        </footer>
      </main>
    </div>
  )
}
