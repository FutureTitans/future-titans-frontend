'use client';

// Public Terms of Service page. Same landing-theme + shared LandingNavbar/PublicFooter as the
// privacy policy page; content is data-driven (SECTIONS). Plain-language terms reflecting what the
// platform actually does; have it reviewed by legal counsel before relying on it in production.
import LandingNavbar from '@/components/shared/LandingNavbar';
import PublicFooter from '@/components/shared/PublicFooter';

const LAST_UPDATED = 'December 15, 2026';
const CONTACT_EMAIL = 'yes@youngpreneurs.ai';

const SECTIONS = [
  {
    id: 'acceptance',
    title: '1. Acceptance of Terms',
    body: [
      'These Terms of Service ("Terms") govern your access to and use of the Youngpreneurs Innovation Challenge platform at youngpreneurs.ai and its related web and mobile applications (together, the "Platform"), operated by Youngpreneurs ("Youngpreneurs", "we", "us" or "our").',
      'By creating an account, accessing or using the Platform, you agree to be bound by these Terms and by our Privacy Policy. If you do not agree, do not use the Platform.',
    ],
  },
  {
    id: 'eligibility',
    title: '2. Eligibility and Student Accounts',
    body: [
      'The Platform is intended for student entrepreneurs, many of whom are minors. If you are under the age of majority in your jurisdiction, you may use the Platform only with the involvement and consent of a parent, guardian or school, who agrees to these Terms on your behalf and is responsible for your use.',
      'Where a school or association enrolls students, that institution represents that it has obtained the necessary consents for those students to use the Platform. You agree to provide accurate account information and to keep it up to date.',
    ],
  },
  {
    id: 'service',
    title: '3. The Service',
    body: [
      'The Platform provides AI-assisted learning modules, an AI coaching experience ("Zunnova"), skill assessments (including SSI scoring), competitions and hackathons, mentorship and expert sessions, a resource library, and related features. We may add, change, suspend or discontinue features at any time.',
    ],
  },
  {
    id: 'accounts',
    title: '4. Account and Security',
    body: [
      'You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account. Do not share your password or let others use your account. Notify us promptly of any unauthorized use. We may suspend or terminate accounts that we reasonably believe are being misused.',
    ],
  },
  {
    id: 'acceptable-use',
    title: '5. Acceptable Use',
    body: ['You agree not to:'],
    bullets: [
      ['Misuse the Platform', 'break the law, infringe others’ rights, or violate these Terms while using it.'],
      ['Upload harmful content', 'post anything unlawful, abusive, hateful, harassing, obscene or otherwise objectionable, or any malware.'],
      ['Compromise security', 'attempt to access other accounts, probe or breach security, scrape, or disrupt the Platform or its infrastructure.'],
      ['Abuse the AI', 'use the AI features to generate harmful, deceptive or infringing content, or attempt to reverse-engineer or extract the underlying models.'],
      ['Misrepresent', 'impersonate anyone, or misrepresent your affiliation, age or identity.'],
    ],
  },
  {
    id: 'content',
    title: '6. Your Content and Submissions',
    body: [
      'You retain ownership of the ideas, documents, images, videos and other materials you submit ("Your Content"). By submitting Your Content, you grant Youngpreneurs a non-exclusive, worldwide, royalty-free license to host, store, display and use it as needed to operate and improve the Platform, to run competitions, and — where you have published a portfolio — to display the portions you have chosen to make public.',
      'You represent that you have the rights to submit Your Content and that it does not infringe any third party’s rights. We may remove content that violates these Terms. For competition entries, additional competition rules may apply and are incorporated by reference where provided.',
    ],
  },
  {
    id: 'ai',
    title: '7. AI Features',
    body: [
      'The Platform uses artificial intelligence, including third-party models, to provide coaching, feedback and scoring. AI output is generated automatically, may contain errors, and is intended for educational purposes only. It is not professional, legal, financial or career advice, and should not be relied upon as such. You are responsible for how you use AI-generated output.',
    ],
  },
  {
    id: 'payments',
    title: '8. Payments, Subscriptions and Refunds',
    body: [
      'Certain features require payment or a paid subscription tier. Payments are processed by our third-party payment provider (Razorpay); by purchasing, you also agree to that provider’s terms. Prices are shown at the point of purchase and may be subject to applicable taxes.',
      'Paid access grants the features described for the relevant tier for the stated period. Unless required by law or expressly stated at purchase, fees are non-refundable. We may change pricing and plan features prospectively; changes will not affect a period you have already paid for.',
    ],
  },
  {
    id: 'ip',
    title: '9. Intellectual Property',
    body: [
      'The Platform, including its software, content, branding, the SURGE framework, the Zunnova character, text, graphics and design, is owned by Youngpreneurs or its licensors and is protected by intellectual-property laws. Except for Your Content and rights expressly granted to you, no rights are transferred. You may not copy, modify, distribute, sell or create derivative works from the Platform without our prior written permission.',
    ],
  },
  {
    id: 'third-party',
    title: '10. Third-Party Services',
    body: [
      'The Platform relies on and may link to third-party services (for example payment processing, AI providers, cloud hosting, email and communication services). We are not responsible for the content, policies or practices of third parties, and your use of their services is governed by their terms.',
    ],
  },
  {
    id: 'termination',
    title: '11. Termination',
    body: [
      'You may stop using the Platform at any time. We may suspend or terminate your access if you breach these Terms, if required by law, or to protect the Platform or its users. On termination, the rights granted to you under these Terms end, while provisions that by their nature should survive (such as content licenses already granted, disclaimers and limitations of liability) continue to apply.',
    ],
  },
  {
    id: 'disclaimers',
    title: '12. Disclaimers',
    body: [
      'The Platform is provided "as is" and "as available", without warranties of any kind, whether express or implied, including warranties of merchantability, fitness for a particular purpose and non-infringement. We do not warrant that the Platform will be uninterrupted, error-free or secure, or that any particular learning, competition or career outcome will result from its use.',
    ],
  },
  {
    id: 'liability',
    title: '13. Limitation of Liability',
    body: [
      'To the maximum extent permitted by law, Youngpreneurs and its team will not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of data, profits or goodwill, arising from your use of the Platform. Our total liability for any claim relating to the Platform will not exceed the amount you paid us, if any, in the twelve months before the claim. Nothing in these Terms limits liability that cannot be limited under applicable law.',
    ],
  },
  {
    id: 'indemnity',
    title: '14. Indemnification',
    body: [
      'You agree to indemnify and hold harmless Youngpreneurs from any claims, damages, losses and expenses (including reasonable legal fees) arising from your use of the Platform, Your Content, or your breach of these Terms, to the extent permitted by applicable law.',
    ],
  },
  {
    id: 'governing-law',
    title: '15. Governing Law',
    body: [
      'These Terms are governed by the laws applicable to Youngpreneurs’ place of operation, without regard to conflict-of-laws rules. Disputes will be subject to the courts of competent jurisdiction there, except where mandatory consumer-protection laws of your place of residence provide otherwise.',
    ],
  },
  {
    id: 'changes',
    title: '16. Changes to These Terms',
    body: [
      'We may update these Terms from time to time. When we make material changes, we will update the "Last updated" date above and, where appropriate, provide additional notice. Your continued use of the Platform after an update means you accept the revised Terms.',
    ],
  },
];

export default function TermsOfService() {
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
            Terms of Service
          </h1>
          <p className="mt-4 text-sm text-[#56615E]">Last updated: {LAST_UPDATED}</p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#3F4A47]">
            These terms explain the rules for using Youngpreneurs — what you can expect from us, and
            what we expect from you. Please read them carefully.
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
              17. Contact Us
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#3F4A47]">
              If you have any questions about these Terms, please contact us:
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
          These Terms are provided for transparency and should be reviewed by qualified legal counsel
          to ensure they meet the requirements that apply to you.
        </p>
      </main>

      <PublicFooter />
    </div>
  );
}
