// P510: one word must not mix Cyrillic and Latin letters in the UI strings.
import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'

// A Latin brand name with an Uzbek Cyrillic suffix is correct spelling.
const ALLOWED = new Set(['Facebook\u043d\u0438'])

// RegExp objects: the tsconfig target does not allow the u flag on a literal.
const CYRILLIC = new RegExp('\\p{Script=Cyrillic}', 'u')
const LATIN = new RegExp('\\p{Script=Latin}', 'u')

for (const file of ['i18n.ts', 'tag-labels.ts']) test(`${file} has no mixed Cyrillic/Latin words`, () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'lib', file), 'utf-8')
  const words = source.replace(/\\[ntr]/g, ' ').match(new RegExp('\\p{L}+', 'gu')) ?? []
  const mixed = words.filter(
    w => CYRILLIC.test(w) && LATIN.test(w) && !ALLOWED.has(w)
  )
  expect(mixed).toEqual([])
})
