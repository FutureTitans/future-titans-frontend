// Founder Path — named bands that replace the raw SSI number on student-facing
// surfaces. Education-policy requirement: students see a band name, never a
// 0–100 score. The numeric SSI is kept server-side and in the admin portal for
// analytics; only the student UI maps it through here.
//
// Bands are 20-point slices of the 0–100 SSI (matching the existing
// college-readiness 5-band slice: Math.ceil(score / 20)). Overall and each of
// the five SSI dimensions use the same ladder.

export const FOUNDER_PATH_NAME = 'Founder Path';

export const FOUNDER_PATH_BANDS = [
  { index: 1, name: 'Spark', blurb: 'Noticing problems and asking the first questions.' },
  { index: 2, name: 'Builder', blurb: 'Turning ideas into first attempts.' },
  { index: 3, name: 'Catalyst', blurb: 'Driving ideas forward with real momentum.' },
  { index: 4, name: 'Changemaker', blurb: 'Creating impact other people can feel.' },
  { index: 5, name: 'Trailblazer', blurb: 'Leading the way for others to follow.' },
];

export const SSI_BAND_COUNT = FOUNDER_PATH_BANDS.length;

const PENDING = {
  index: 0,
  name: 'Not yet assessed',
  blurb: 'Complete your first check-in to begin your Founder Path.',
  total: SSI_BAND_COUNT,
  assessed: false,
};

/**
 * Map a 0–100 SSI value to a Founder Path band.
 * @param {number} score  0–100
 * @param {boolean} [assessed]  defaults to score > 0
 * @returns {{index:number,name:string,blurb:string,total:number,assessed:boolean}}
 */
export function ssiBand(score, assessed) {
  const n = Number(score) || 0;
  const isAssessed = assessed === undefined ? n > 0 : !!assessed;
  if (!isAssessed) return PENDING;
  const idx = Math.min(SSI_BAND_COUNT, Math.max(1, Math.ceil(n / 20)));
  return { ...FOUNDER_PATH_BANDS[idx - 1], total: SSI_BAND_COUNT, assessed: true };
}

/** Band name only (e.g. for interpolating into prototype markup). */
export const ssiBandName = (score, assessed) => ssiBand(score, assessed).name;

/**
 * Compact 5-dot band meter (filled ● for the reached band, ○ for the rest) —
 * for tight navbar/rail pills where a full band word would overflow. The band
 * name goes in the element's title/tooltip. Not-yet-assessed renders all empty.
 */
export function ssiBandDots(score, assessed) {
  const b = ssiBand(score, assessed);
  return '●'.repeat(b.index) + '○'.repeat(b.total - b.index);
}
