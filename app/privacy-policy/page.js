'use client';

// Public Privacy Policy page. Landing-theme (cream / dark-green / gold), using the shared
// LandingNavbar + PublicFooter like the other marketing pages. Content is data-driven (SECTIONS)
// for easy editing. This is a plain-language policy reflecting what the platform actually
// handles; have it reviewed by legal counsel before relying on it in production.
import LandingNavbar from '@/components/shared/LandingNavbar';
import PublicFooter from '@/components/shared/PublicFooter';

const LAST_UPDATED = 'December 15, 2026';
const CONTACT_EMAIL = 'yes@youngpreneurs.ai';

const SECTIONS = [
  {
    id: 'intro',
    title: '1. Introduction',
    body: [
      'Youngpreneurs ("Youngpreneurs", "we", "us" or "our") operates the Youngpreneurs Innovation Challenge platform at youngpreneurs.ai and its related web and mobile applications (together, the "Platform"). The Platform is an AI-powered learning and competition experience for student entrepreneurs.',
      'This Privacy Policy explains what information we collect, how we use and protect it, and the choices you have. Because many of our users are students under 18, we take particular care with children\'s data — please read the "Children\'s Privacy" section below. By using the Platform you agree to the practices described here.',
    ],
  },
  {
    id: 'information-we-collect',
    title: '2. Information We Collect',
    body: ['We collect the following categories of information:'],
    bullets: [
      ['Account information', 'the name, email address, phone number, school, class/grade, and city and country you provide when you sign up or when a school enrolls you.'],
      ['Learning activity', 'your progress through modules and chapters, time spent, learning streaks, achievements, and your SSI (Self-Awareness, Understanding, Resilience, Growth and Entrepreneurial Leadership) scores.'],
      ['AI conversations', 'the messages you exchange with our AI coach ("Zunnova") and any content you submit for AI feedback or scoring.'],
      ['Submissions and uploads', 'idea submissions, documents, images and videos you upload (for example to a competition entry or your profile).'],
      ['Payment information', 'when you purchase access, payments are processed by our payment provider (Razorpay). We receive confirmation and transaction references but do not store your full card or bank details on our servers.'],
      ['Technical and usage data', 'device and browser information, IP address, and basic analytics about how the Platform is used, collected through cookies and similar technologies.'],
    ],
  },
  {
    id: 'how-we-use',
    title: '3. How We Use Your Information',
    body: ['We use the information we collect to:'],
    bullets: [
      ['Provide the Platform', 'create and manage your account, deliver modules, run the AI coach, track progress, score submissions and operate the Innovation Club.'],
      ['Personalize learning', 'adapt coaching and recommendations to your progress and SSI profile.'],
      ['Process payments', 'complete and reconcile purchases and manage your subscription tier.'],
      ['Communicate', 'send account, support, competition and (where you have opted in) newsletter emails.'],
      ['Improve and secure', 'understand how the Platform is used, fix problems, prevent abuse and keep accounts secure.'],
    ],
  },
  {
    id: 'ai',
    title: '4. AI Processing',
    body: [
      'Our AI features (the Zunnova coach and automated scoring) are powered by third-party large language models, including Google\'s Gemini API. When you interact with these features, your messages and the content you submit are sent to the AI provider to generate responses and scores. We instruct our providers to process this content only to deliver the feature and not to use it to train their general models where such controls are available.',
      'AI responses are generated automatically and are intended as educational guidance. They may not always be accurate and should not be treated as professional, legal or financial advice.',
    ],
  },
  {
    id: 'children',
    title: '5. Children\'s Privacy',
    body: [
      'The Platform is designed for school-age students, many of whom are minors. We only collect the information needed to deliver the learning experience, and we do not knowingly use students\' personal information for advertising or sell it to third parties.',
      'Where students are enrolled through a school or by a parent or guardian, we rely on that school, parent or guardian to provide appropriate consent for the student\'s use of the Platform. A parent, guardian or school may request access to, correction of, or deletion of a student\'s personal information by contacting us at the address below.',
      'Public student profiles (portfolios) are only published when the student or their account enables them, and they are designed to exclude sensitive personal details such as full contact information, exact school identifiers and class information.',
    ],
  },
  {
    id: 'sharing',
    title: '6. How We Share Information',
    body: [
      'We do not sell your personal information. We share it only in the following circumstances:',
    ],
    bullets: [
      ['Service providers', 'trusted vendors who help us run the Platform, such as payment processing (Razorpay), AI model providers (e.g. Google Gemini), cloud hosting and file storage (Vercel), email delivery, and, where used, voice/calling services (ElevenLabs and Plivo). They may process your data only on our instructions.'],
      ['Schools and administrators', 'where you join through a school or association, relevant progress and participation data may be shared with that school or program administrator.'],
      ['Legal and safety', 'where required by law, or to protect the rights, safety and security of our users or the Platform.'],
      ['Business transfers', 'if we are involved in a merger, acquisition or sale of assets, your information may be transferred as part of that transaction.'],
    ],
  },
  {
    id: 'cookies',
    title: '7. Cookies and Analytics',
    body: [
      'We use cookies and similar technologies to keep you signed in, remember your preferences and understand how the Platform is used (including through privacy-conscious analytics). You can control cookies through your browser settings, though some features may not work properly without them.',
    ],
  },
  {
    id: 'security',
    title: '8. Data Security',
    body: [
      'We use administrative, technical and organizational measures designed to protect your information, including encrypted connections, access controls and authentication tokens. No method of transmission or storage is completely secure, so we cannot guarantee absolute security, but we work to protect your data and to respond promptly to any incident.',
    ],
  },
  {
    id: 'retention',
    title: '9. Data Retention',
    body: [
      'We keep your information for as long as your account is active and as needed to provide the Platform, comply with our legal obligations, resolve disputes and enforce our agreements. When information is no longer needed, we delete or anonymize it.',
    ],
  },
  {
    id: 'rights',
    title: '10. Your Rights and Choices',
    body: [
      'Depending on where you live, you may have the right to access, correct, download or delete your personal information, to object to or restrict certain processing, and to withdraw consent. You can update much of your information from your profile, unsubscribe from newsletters using the link in those emails, and contact us to exercise any other rights. We will respond in line with applicable law.',
    ],
  },
  {
    id: 'international',
    title: '11. International Data Transfers',
    body: [
      'We and our service providers may process and store information in countries other than your own. Where we transfer information across borders, we take steps to ensure it remains protected consistent with this Policy and applicable law.',
    ],
  },
  {
    id: 'changes',
    title: '12. Changes to This Policy',
    body: [
      'We may update this Privacy Policy from time to time. When we make material changes, we will update the "Last updated" date above and, where appropriate, provide additional notice. Your continued use of the Platform after an update means you accept the revised Policy.',
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0C1110]">
      <LandingNavbar />

      {/* Hero */}
      <header className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 80% at 50% 0%, rgba(212,175,55,0.14), rgba(250,248,243,0) 60%)',
          }}
        />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#04251E]/12 bg-white px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#11463C]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            Legal
          </span>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-[#04251E] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-[#56615E]">Last updated: {LAST_UPDATED}</p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#3F4A47]">
            Your trust matters to us. This policy explains what information Youngpreneurs collects,
            how we use and protect it, and the choices you have — with special care for our younger
            learners.
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="relative mx-auto max-w-3xl px-6 pb-24">
        <div className="rounded-3xl border border-[#04251E]/10 bg-white/70 p-6 shadow-[0_30px_70px_-40px_rgba(4,33,29,0.25)] backdrop-blur sm:p-10">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28 border-t border-[#04251E]/8 py-8 first:border-t-0 first:pt-0">
              <h2 className="text-xl font-semibold tracking-tight text-[#04251E] sm:text-2xl">
                {s.title}
              </h2>
              {s.body?.map((p, i) => (
                <p key={i} className="mt-4 text-[15px] leading-relaxed text-[#3F4A47]">
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="mt-5 space-y-3">
                  {s.bullets.map(([label, text], i) => (
                    <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-[#3F4A47]">
                      <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-[#D4AF37]" />
                      <span>
                        <span className="font-semibold text-[#04251E]">{label}</span>
                        {' — '}
                        {text}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Contact */}
          <section id="contact" className="scroll-mt-28 border-t border-[#04251E]/8 py-8">
            <h2 className="text-xl font-semibold tracking-tight text-[#04251E] sm:text-2xl">
              13. Contact Us
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3F4A47]">
              If you have questions about this Privacy Policy, or you would like to access, correct
              or delete personal information (including on behalf of a student), please contact us:
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#04251E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#073329]"
            >
              {CONTACT_EMAIL}
            </a>
          </section>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-[#8A9491]">
          This Privacy Policy is provided for transparency and should be reviewed by qualified legal
          counsel to ensure it meets the requirements that apply to you.
        </p>
      </main>

      <PublicFooter />
    </div>
  );
}
