import type { Metadata } from 'next'

// P456: Google Play requires a privacy policy URL for com.hadithverifier.app.
// Every statement here was checked against the code on 2026-12-01 - change the
// policy in the same commit as any change to what the app collects or sends.

export const metadata: Metadata = {
  title: 'Privacy Policy — Hadith Verifier',
  description: 'What Hadith Verifier collects, why, and who processes it.',
  alternates: { canonical: 'https://hadithverifier.com/privacy' },
}

const CONTACT = 'hadithverifier@gmail.com'
const UPDATED = '1 December 2026'

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px 64px', lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>Privacy Policy</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>Hadith Verifier (hadithverifier.com and the Android app com.hadithverifier.app). Last updated: {UPDATED}.</p>

      <p>
        Hadith Verifier is a free tool that checks whether a hadith or dua shared on social media is authentic.
        There are no accounts, no sign-in and no ads. This page explains what happens to the information you give it.
      </p>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>What we process</h2>
      <ul>
        <li>
          <b>The text or image you submit for checking.</b> It is sent to Anthropic (the Claude AI model) to be analysed,
          and the result is shown to you.
        </li>
        <li>
          <b>Posts found to be fabricated or weak.</b> When a check finds a problem, the submitted text and the result
          (verdict, explanation, sources, suggested reply) are saved in our database so a reviewer can look at them.
          Your name, contact details or device identifiers are not saved with it.
        </li>
        <li>
          <b>Voice.</b> If you use voice search, your device&apos;s own speech recognition turns your words into text, and
          that text is sent to Anthropic to understand the request. If you use the read-aloud button, the text being read
          is sent to ElevenLabs to produce the speech.
        </li>
        <li>
          <b>Your IP address.</b> It is used only in the server&apos;s memory to limit how many checks can be made in a
          short time, and is not stored.
        </li>
        <li>
          <b>Usage statistics.</b> The website uses Google Analytics, which collects information such as pages viewed,
          approximate location, device and browser type, and uses cookies for this.
        </li>
      </ul>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>Telegram bot</h2>
      <p>
        If you use @HadithVerifierBot, the messages, images or videos you send it are processed in the same way to check
        them (the speech in a video is turned into text by ElevenLabs), and the bot replies in the same chat. We do not keep a list of users.
      </p>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>Who processes the data</h2>
      <ul>
        <li>Anthropic - AI analysis of submitted text and images</li>
        <li>ElevenLabs - speech-to-text and text-to-speech</li>
        <li>Supabase - database for flagged posts</li>
        <li>Vercel - hosting</li>
        <li>Google - Google Analytics</li>
      </ul>
      <p>We do not sell your data and do not use it for advertising.</p>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>Children</h2>
      <p>Hadith Verifier is not directed at children under 13 and does not knowingly collect their personal information.</p>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>Your choices</h2>
      <p>
        Do not submit personal information you do not want processed. To have a saved post removed, see
        {' '}<a href="#delete">Delete your data</a> below. For any other question about this policy, write to
        {' '}<a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
      </p>

      <h2 id="delete" style={{ fontSize: 20, marginTop: 28 }}>Delete your data</h2>
      <ol>
        <li>
          Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a> with the subject &quot;Delete my data&quot; and paste the text
          of the post you checked, so we can find it.
        </li>
        <li>
          We delete the saved post and its check result (verdict, explanation, sources, suggested reply) within 30 days
          and reply to confirm.
        </li>
      </ol>
      <p>
        Nothing else needs deleting: images, voice, IP addresses and posts that were found authentic are not stored.
        Usage statistics are kept by Google Analytics under its own data-retention settings and cannot be tied to a
        submitted post. There are no accounts, so there is no account to delete.
      </p>

      <h2 style={{ fontSize: 20, marginTop: 28 }}>Changes</h2>
      <p>If this policy changes, the new version will be published on this page with a new date.</p>
    </main>
  )
}
