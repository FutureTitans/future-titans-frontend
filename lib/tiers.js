// Subscription tier display metadata for the student-facing plan surfaces.
// Display only — the authoritative prices live in the backend
// (paymentController.js TIER_PRICING); the internal tier ids stay
// digital/extended/premium. These are the public-facing names ("Titan" line).
//
// Session / webinar / mentorship lines are delivered OFF-PLATFORM (physical/live);
// in the app they are informational text, not gated features. The only in-app gate
// is the Innovation Club, unlocked from the Extended tier up (see hasInnovationClub).

// Public display names for each internal tier id. Change names here only.
export const TIER_LABELS = {
  digital: 'Titan',
  extended: 'Titan Core',
  premium: 'Titan+',
  legacy: 'Full access', // grandfathered pre-tier members
};

export const tierLabel = (id) => TIER_LABELS[id] || id;

// Off-platform delivery disclaimer shown under the plans.
export const SESSIONS_NOTE =
  'Trainer-led sessions, expert webinars and group mentorship are delivered as scheduled live sessions outside the platform. Cadence and calendar are confirmed at onboarding.';

// Tiers that unlock the Innovation Club. Mirrors the backend gate
// requireTier('extended') + the grandfathered 'legacy' tier.
export const IC_TIERS = ['extended', 'premium', 'legacy'];

export const hasInnovationClub = (tier) => IC_TIERS.includes(tier);

// ── Feature comparison matrix (from the Programme Packages sheet) ──
// Columns, left→right. The first three are self-select tiers (Razorpay checkout);
// the fourth is a bespoke "Get Quotation" option (contact, not purchasable in-app).
export const COLUMNS = [
  { id: 'digital', name: 'Titan', priceLabel: '₹1,500', priceNote: '+ 18% GST', kind: 'buy', recommended: false },
  { id: 'extended', name: 'Titan Core', priceLabel: '₹3,499', priceNote: 'incl. GST', kind: 'buy', recommended: true },
  { id: 'premium', name: 'Titan+', priceLabel: '₹5,499', priceNote: 'incl. GST', kind: 'buy', recommended: false },
  { id: 'quotation', name: 'Bespoke', priceLabel: 'Get Quotation', priceNote: 'tailored to your school', kind: 'quote', recommended: false },
];

// Each row's `cells` aligns with COLUMNS order: [digital, extended, premium, quotation].
export const COMPARISON = [
  {
    group: 'Learning Modules',
    rows: [
      { label: 'Beginner Module', sub: 'S.U.R.G.E.™ foundations in creative thinking & problem identification.', cells: [true, true, true, true] },
      { label: 'Intermediate Module', sub: 'By Naisha Kapoor, Founder of Trumsy.ai — analytical thinking.', cells: [true, true, true, true] },
      { label: 'Advanced Module', sub: 'By Prof. Fred Katz, Johns Hopkins University — strategic thinking.', cells: [true, true, true, true] },
      { label: 'Zunnova™ AI companion', sub: 'Guides questioning, idea exploration & independent problem-solving.', cells: [true, true, true, true] },
      { label: 'Future Titans™ Competition', sub: 'IIT Kharagpur certification, incubation & cash prizes.', cells: [true, true, true, true] },
    ],
  },
  {
    group: 'Innovation Club',
    rows: [
      { label: 'Innovation Club — Regular', sub: 'Quizzes, polls, innovation missions & community discussions.', cells: [true, true, true, true] },
      { label: 'Innovation Club — Advanced', sub: 'Real-life challenges, collaborative projects & a planned virtual world.', cells: [false, true, true, true] },
    ],
  },
  {
    group: 'Live Sessions',
    note: 'Trainer-led innovation, critical thinking & applied learning.',
    rows: [
      { label: 'Weekly session', sub: '≈ 4 per month', cells: [false, false, false, true] },
      { label: 'Fortnightly session', sub: '≈ 2 per month', cells: [false, false, true, true] },
      { label: 'Monthly session', sub: '1 per month', cells: [false, true, false, true] },
    ],
  },
  {
    group: 'Expert Webinars',
    note: 'Industry insights, real-world experience & student Q&A.',
    rows: [
      { label: 'Monthly', sub: '12 / year', cells: [false, false, false, true] },
      { label: 'Bimonthly', sub: '6 / year', cells: [false, false, true, true] },
      { label: 'Quarterly', sub: '4 / year', cells: [false, true, false, true] },
    ],
  },
  {
    group: 'Group Mentorship',
    note: 'Groups of 5–10 students — mentor guidance, feedback & idea refinement.',
    rows: [
      { label: 'Monthly', sub: '12 / year', cells: [false, false, false, true] },
      { label: 'Bimonthly', sub: '6 / year', cells: [false, false, false, true] },
      { label: 'Quarterly', sub: '4 / year', cells: [false, false, true, true] },
    ],
  },
  {
    group: 'Physical Bootcamp',
    rows: [
      { label: 'On-campus bootcamp', sub: 'Hands-on innovation, teamwork & leadership at the school.', cells: [false, false, false, true] },
    ],
  },
];
