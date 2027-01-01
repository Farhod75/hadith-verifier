import { test, expect, Page } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { FABRICATED_POSTS, VALID_SOURCE_DOMAINS } from './fixtures/test-data'

// ─── DESIGN DECISION (P043) ───────────────────────────────────────────────────
// All tests that require a result panel use page.route() to mock /api/analyze.
// Reasons:
//   1. Claude API latency is 15-30s with seerah_context — CI times out at 110s
//   2. Language tests validate UI rendering, not Claude output
//   3. Real Claude validation belongs in pytest suite (test_analyze_api.py)
//      which runs against production on a controlled schedule
//
// Tests tagged @real-api are skipped in CI (see playwright.config.ts grep)
// and run separately via: npx playwright test --grep @real-api
// ─────────────────────────────────────────────────────────────────────────────

const MOCK = (lang = 'en') => ({
  verdict: 'fabricated',
  confidence: 'high',
  severity: 'CRITICAL',
  claim_summary:
    lang === 'ar' ? 'ادعاء كاذب نسب إلى النبي ﷺ' :
    lang === 'ru' ? 'Ложное утверждение, приписанное Пророку ﷺ' :
    lang === 'uz' ? 'Payg\'ambar ﷺ ga nisbatan yolg\'on da\'vo' :
    'False claim attributed to the Prophet ﷺ',
  analysis:
    lang === 'ar' ? 'هذه الرواية موضوعة ولا أصل لها في كتب الحديث المعتمدة.' :
    lang === 'ru' ? 'Этот хадис является выдуманным и не имеет основания в достоверных источниках.' :
    lang === 'uz' ? 'Bu rivoyat to\'qima bo\'lib, hech bir ishonchli hadis to\'plamida topilmaydi.' :
    'This narration is fabricated and has no basis in authentic hadith collections.',
  authentic_alternative:
    lang === 'ar' ? 'لا يوجد حديث صحيح بهذا المعنى' :
    lang === 'ru' ? 'Достоверного хадиса с таким смыслом не существует.' :
    lang === 'uz' ? 'Bunday mazmunda sahih hadis mavjud emas.' :
    'No authentic hadith with this meaning exists.',
  red_flags: ['No isnad chain provided', 'Reward inflation pattern'],
  references: [
    {
      source: 'Sahih al-Bukhari',
      description: 'No such narration found',
      url: 'https://sunnah.com/bukhari:1',
      authority: 'tier1'
    },
    {
      source: 'IslamQA',
      description: 'Scholars confirm fabrication',
      url: 'https://islamqa.info/en/answers/1234',
      authority: 'tier2'
    }
  ],
  suggested_comment:
    lang === 'ar' ? 'أخي الكريم، هذا الحديث لا أصل له في كتب السنة الموثوقة.' :
    lang === 'ru' ? 'Уважаемый брат, этот хадис является выдуманным. Пожалуйста, проверяйте источники.' :
    lang === 'uz' ? 'Aziz birodar, bu hadis to\'qima. Iltimos, ishonchli manbalardan tekshiring.' :
    'Dear brother, this hadith is fabricated. Please verify from authentic sources.',
  seerah_context:
    lang === 'ar' ? 'كان النبي ﷺ يحذر دائماً من الكذب عليه قائلاً من كذب علي متعمداً.' :
    lang === 'ru' ? 'Пророк ﷺ предупреждал о недопустимости лжи в его адрес.' :
    lang === 'uz' ? 'Payg\'ambar ﷺ unga nisbatan yolg\'on gapirmaslikdan ogohlantirganlar.' :
    'The Prophet ﷺ warned against attributing false statements to him.'
})

async function mockAnalyze(page: Page, lang = 'en') {
  await page.route('**/api/analyze', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK(lang))
    })
  )
}

async function getCommentText(page: Page): Promise<string> {
  await page.waitForSelector('text=/verified sources/i', { timeout: 20000 })
  return page.evaluate(() => {
    const divs = Array.from(document.querySelectorAll('div'))
    const label = divs.find(el =>
      el.className?.includes?.('uppercase') &&
      el.textContent?.includes('Ready-to-post comment')
    )
    if (!label) return '__LABEL_NOT_FOUND__'
    const card = label.closest('.bg-white.rounded-xl') ?? label.parentElement?.parentElement
    if (!card) return '__CARD_NOT_FOUND__'
    return card.querySelector('.bg-gray-50.rounded-lg')?.textContent?.trim() ?? '__EMPTY__'
  })
}

// ═════════════════════════════════════════════════════════════════════════════
// UI — no API needed
// ═════════════════════════════════════════════════════════════════════════════
test.describe('UI — Page loads correctly', () => {
  test('empty analyze shows a hint instead of a dead button (P431)', async ({ page }) => {
    await page.goto('/')
    const btn = page.getByTestId('analyze-button')
    await expect(btn).toBeEnabled()
    await btn.click()
    await expect(page.getByTestId('empty-hint')).toBeVisible()
    await page.locator('textarea').first().fill('x')
    await expect(page.getByTestId('empty-hint')).toHaveCount(0)
  })

  test('should display header and tabs', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Hadith Verifier').first()).toBeVisible()
    await expect(page.getByTestId('analyze-button')).toBeVisible()
  })

  test('should show stats in header', async ({ page }) => {
    await page.goto('/')
    await page.setViewportSize({ width: 1024, height: 768 })
    await expect(page.locator('header').getByText('Checked').first()).toBeVisible()
    await expect(page.locator('header').getByText('Flagged').first()).toBeVisible()
  })

  test('should show paste text and upload buttons', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('button', { name: /paste text/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /upload screenshot/i })).toBeVisible()
  })

  test('should show reply language buttons', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('text=Reply in:').locator('..')).toBeVisible()
  })

  test('should show language switcher in header', async ({ page }) => {
    await page.goto('/')
    await expect(
      page.locator('header button').filter({ hasText: /English|O'zbek|Ўзбек|Русский|العربية/ }).first()
    ).toBeVisible()
  })

  test('should switch UI to Uzbek Cyrillic', async ({ page }) => {
    await page.goto('/')
    await page.locator('header button').filter({ hasText: /English/ }).click()
    await page.getByText('Ўзбек').click()
    await expect(page.locator('header button').filter({ hasText: /Ўзбек/ })).toBeVisible()
  })

  test('should load fabricated example', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /fabricated/i }).click()
    expect(await page.locator('textarea').first().inputValue()).toContain('4000')
  })

  test('should load chain message example', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /chain/i }).click()
    expect((await page.locator('textarea').first().inputValue()).length).toBeGreaterThan(10)
  })
})

// ═════════════════════════════════════════════════════════════════════════════
// ANALYSIS FLOW — mocked (fast, deterministic)
// ═════════════════════════════════════════════════════════════════════════════
test.describe('UI — Analysis flow (CT-GenAI)', () => {
  test('should show verdict after analysis', async ({ page }) => {
    await mockAnalyze(page, 'en')
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.getByTestId('analyze-button').click()
    await page.waitForSelector('text=/fabricated/i', { timeout: 15000 })
    await expect(page.locator('text=/fabricated/i').first()).toBeVisible()
  })

  test('should show verified sources section', async ({ page }) => {
    await mockAnalyze(page, 'en')
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.getByTestId('analyze-button').click()
    await page.waitForSelector('text=/verified sources/i', { timeout: 15000 })
    await expect(page.getByText(/verified sources/i)).toBeVisible()
  })

  test('shows no unsourced story card even if the API sends one (P390)', async ({ page }) => {
    await mockAnalyze(page, 'en')            // the mock still carries a seerah_context string
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.getByTestId('analyze-button').click()
    await page.waitForSelector('text=/verified sources/i', { timeout: 15000 })
    await expect(page.getByText(/story behind/i)).toHaveCount(0)
    await expect(page.getByText(/Ar-Raheeq/i)).toHaveCount(0)
  })

  test('should show non-empty comment', async ({ page }) => {
    await mockAnalyze(page, 'en')
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.chain_message)
    await page.getByTestId('analyze-button').click()
    const text = await getCommentText(page)
    expect(text).not.toMatch(/^__.*__$/)
    expect(text.length).toBeGreaterThan(20)
    expect(text).not.toContain('undefined')
  })
})

// ═════════════════════════════════════════════════════════════════════════════
// LANGUAGE SWITCHING — mocked (tests UI rendering, not Claude output)
// ═════════════════════════════════════════════════════════════════════════════
test.describe('Language switching (CT-GenAI)', () => {
  test('should render Uzbek when UZ selected', async ({ page }) => {
    await mockAnalyze(page, 'uz')
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.locator('text=Reply in:').locator('..').getByRole('button', { name: 'UZ' }).click()
    await page.getByTestId('analyze-button').click()
    const text = await getCommentText(page)
    expect(text).not.toMatch(/^__.*__$/)
    expect(text.length).toBeGreaterThan(10)
    expect(/[А-Яа-яЎўҚқҒғҲҳa-zA-Z]/.test(text)).toBe(true)
  })

  test('Reply in offers EN UZ RU TJ and no AR (P461)', async ({ page }) => {
    await page.goto('/')
    const row = page.locator('text=Reply in:').locator('..')
    await expect(row.getByRole('button', { name: 'AR', exact: true })).toHaveCount(0)
    for (const name of ['EN', 'UZ', 'RU', 'TJ']) {
      await expect(row.getByRole('button', { name, exact: true })).toBeVisible()
    }
  })

  test('viewport opts into safe areas for the Android app (P460)', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/)
  })

  test('should render Russian when RU selected', async ({ page }) => {
    await mockAnalyze(page, 'ru')
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.locator('text=Reply in:').locator('..').getByRole('button', { name: 'RU' }).click()
    await page.getByTestId('analyze-button').click()
    const text = await getCommentText(page)
    expect(text).not.toMatch(/^__.*__$/)
    expect(text.length).toBeGreaterThan(10)
    expect(/[А-Яа-я]/.test(text)).toBe(true)
  })
})

// ═════════════════════════════════════════════════════════════════════════════
// REAL API TESTS — tagged @real-api
// Skipped in CI. Run manually: npx playwright test --grep @real-api
// Or against prod: $env:BASE_URL="https://hadithverifier.com"; npx playwright test --grep @real-api
// ═════════════════════════════════════════════════════════════════════════════
test.describe('AI — Real API validation @real-api', () => {
  test.setTimeout(120000)

  test('@real-api should provide real URLs from valid sources', async ({ page }) => {
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.uzbek)
    await page.getByTestId('analyze-button').click()
    await page.waitForSelector('text=/verified sources/i', { timeout: 110000 })
    const sourceLinks = page.locator('main').first().locator('a[href^="https://"]')
    const count = await sourceLinks.count()
    expect(count).toBeGreaterThan(0)
    let foundValid = false
    for (let i = 0; i < count; i++) {
      const href = await sourceLinks.nth(i).getAttribute('href')
      if (href && VALID_SOURCE_DOMAINS.some((d: string) => href.includes(d))) {
        foundValid = true; break
      }
    }
    expect(foundValid).toBe(true)
  })

  test('@real-api should generate non-empty comment in English', async ({ page }) => {
    await page.goto('/')
    await page.locator('textarea').first().fill(FABRICATED_POSTS.chain_message)
    await page.getByTestId('analyze-button').click()
    const text = await getCommentText(page)
    expect(text.length).toBeGreaterThan(50)
    expect(text).not.toContain('undefined')
  })
})


// P457: the admin queue tab is hidden from visitors; the privacy link is on every page view
test.describe('P457 - admin tab hidden, privacy link shown', () => {
  test('no admin tab without ?admin, privacy link present', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('button').filter({ hasText: /admin queue/i })).toHaveCount(0)
    await expect(page.getByTestId('privacy-link')).toHaveAttribute('href', '/privacy')
  })
  test('?admin shows the admin tab', async ({ page }) => {
    await page.goto('/?admin=1')
    await expect(page.locator('button').filter({ hasText: /admin queue/i })).toHaveCount(1)
  })
})

test.describe('Speak button follows the UI language (P463)', () => {
  test('Russian UI shows Говорить', async ({ page }) => {
    await page.goto('/')
    if (await page.getByRole('button', { name: /Speak/ }).count() === 0) test.skip(true, 'speech input not supported in this browser')
    await page.locator('header button').filter({ hasText: /English/ }).first().click()
    await page.locator('header').getByRole('button', { name: /Русский/ }).click()
    await expect(page.getByRole('button', { name: /Говорить/ }).first()).toBeVisible()
  })
})

test.describe('Tabs fit a phone screen in every language (P464)', () => {
  for (const lang of ['English', 'Русский', 'Тоҷикӣ', 'Ўзбек']) {
    test(`Search tab fully visible at 412px - ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width: 412, height: 915 })
      await page.goto('/')
      if (lang !== 'English') {
        await page.locator('header button').filter({ hasText: /English/ }).first().click()
        await page.locator('header').getByRole('button', { name: new RegExp(lang) }).click()
      }
      const search = page.getByTestId('tabs').getByRole('button', { name: /🔍/ })
      await expect(search).toBeVisible()
      const box = await search.boundingBox()
      expect(box && box.x >= 0 && box.x + box.width <= 412).toBe(true)
    })
  }
})

// P537: the label already ends with a colon in lib/i18n.ts, the page must not add another
test.describe('One colon after a label (P537)', () => {
  for (const lang of ['English', 'Русский', 'Тоҷикӣ', 'Ўзбек']) {
    test(`Popular tags label on the Search tab - ${lang}`, async ({ page }) => {
      await page.goto('/')
      if (lang !== 'English') {
        await page.locator('header button').filter({ hasText: /English/ }).first().click()
        await page.locator('header').getByRole('button', { name: new RegExp(lang) }).click()
      }
      await page.getByTestId('tabs').getByRole('button', { name: /🔍/ }).click()
      const label = page.getByRole('button', { name: /^#(salah|намаз|намоз)$/ }).locator('xpath=preceding-sibling::span')
      await expect(label).toHaveText(/[^:\s]:$/)
    })
  }

  test('no label that ends with a colon gets a second one in the page', () => {
    const i18n = fs.readFileSync(path.join(__dirname, '..', 'lib', 'i18n.ts'), 'utf-8')
    const page = fs.readFileSync(path.join(__dirname, '..', 'app', 'page.tsx'), 'utf-8')
    const keys = Array.from(new Set(Array.from(i18n.matchAll(/^\s+(\w+):\s*'.*:',/gm)).map(m => m[1])))
    expect(keys).toContain('searchPopular')
    expect(keys.filter(k => page.includes(`{tr.${k}}:`))).toEqual([])
  })
})

// P540: tag names on the Search tab follow the UI language, the value sent to the API stays English
test.describe('Tag names follow the UI language (P540)', () => {
  const WORDS: [string, string, string][] = [
    ['English', 'salah', 'fasting'], ['Русский', 'намаз', 'пост'], ['Тоҷикӣ', 'намоз', 'рӯза'],
    ['Ўзбек', 'намоз', 'рўза'], ["O'zbek", 'namoz', "ro'za"],
  ]
  for (const [lang, prayer, fasting] of WORDS) {
    test(`Filter and popular tags - ${lang}`, async ({ page }) => {
      await page.goto('/')
      if (lang !== 'English') {
        await page.locator('header button').filter({ hasText: /English/ }).first().click()
        await page.locator('header').getByRole('button', { name: new RegExp(lang) }).click()
      }
      await page.getByTestId('tabs').getByRole('button', { name: /🔍/ }).click()
      await expect(page.getByRole('button', { name: `#${prayer}`, exact: true })).toBeVisible()
      await expect(page.locator('option[value="fasting"]')).toHaveText(fasting)
      const names = await page.locator('select').filter({ has: page.locator('option[value="fasting"]') }).locator('option').allInnerTexts()
      expect(new Set(names).size).toBe(names.length)
      if (['Русский', 'Тоҷикӣ', 'Ўзбек'].includes(lang)) expect(names.filter(n => /[a-z]/i.test(n))).toEqual([])
    })
  }
})

// P475: several screenshots of one post, shown as numbered tiles, up to four
test.describe('UI - several screenshots (P475)', () => {
  const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const file = (n: number) => ({ name: `s${n}.png`, mimeType: 'image/png', buffer: PIXEL })

  test('two screenshots show two tiles and keep the add button', async ({ page }) => {
    await page.goto('/')
    await page.locator('input[type=file][multiple]').first().setInputFiles([file(1), file(2)])
    await expect(page.getByTestId('screenshot-grid').locator('img')).toHaveCount(2)
    await expect(page.getByTestId('add-screenshot')).toBeVisible()
  })

  test('a fifth screenshot is not added', async ({ page }) => {
    await page.goto('/')
    const input = page.locator('input[type=file][multiple]').first()
    await input.setInputFiles([file(1), file(2), file(3)])
    await expect(page.getByTestId('screenshot-grid').locator('img')).toHaveCount(3)
    await input.setInputFiles([file(4), file(5)])
    await expect(page.getByTestId('screenshot-grid').locator('img')).toHaveCount(4)
    await expect(page.getByTestId('add-screenshot')).toHaveCount(0)
  })
})
