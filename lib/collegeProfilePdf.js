import { jsPDF } from 'jspdf';
import { ssiBand } from '@/lib/ssiBand';

// One-page A4 "College Readiness Profile" built from the student's composed
// portfolio data (the same shape /portfolio/me/data returns). Client-side,
// vector text, lazy-loaded on click. This is the student's OWN download for
// college/scholarship applications, so their real name is appropriate — but no
// email/phone/address is ever included.

const GOLD = [201, 168, 76];
const GREEN = [14, 42, 27];
const GREY = [110, 110, 110];
const BODY = [40, 40, 40];

const SSI_DIMS = [
  ['selfAwareness', 'Self-Awareness'],
  ['understandingOpportunities', 'Understanding Opportunities'],
  ['resilience', 'Resilience'],
  ['growthExecution', 'Growth & Execution'],
  ['entrepreneurialLeadership', 'Entrepreneurial Leadership'],
];

const pretty = (s) => (s || '').replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const num = (v) => Math.round(Number(v) || 0);

export async function downloadCollegeProfile(data) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;
  const M = 18;
  const BOTTOM = 280;
  let y = 20;

  const profile = data?.profile || {};
  const ssi = data?.ssi || {};
  const timeline = Array.isArray(ssi.timeline) ? ssi.timeline : [];
  const missions = Array.isArray(data?.missionsSolved) ? data.missionsSolved : [];
  const achievements = Array.isArray(data?.achievements) ? data.achievements : [];
  const name = profile.displayName || profile.name || 'Student';

  // Stop adding content once the single page is full (truncate gracefully).
  const room = (need) => y + need <= BOTTOM;

  const heading = (t) => {
    if (!room(14)) return false;
    y += 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...GREEN);
    doc.text(t.toUpperCase(), M, y);
    y += 2.5;
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.3);
    doc.line(M, y, W - M, y);
    y += 5;
    return true;
  };

  // ---- Header ----
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...GREEN);
  doc.text(name, M, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text('COLLEGE READINESS PROFILE', W - M, y - 4, { align: 'right' });
  y += 7;

  if (profile.tagline) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(...GOLD);
    doc.text(doc.splitTextToSize(profile.tagline, W - 2 * M), M, y);
    y += 6;
  }
  if (profile.aspiration) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...BODY);
    const lines = doc.splitTextToSize(profile.aspiration, W - 2 * M);
    doc.text(lines, M, y);
    y += lines.length * 4.6 + 1;
  }

  y += 2;
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.6);
  doc.line(M, y, W - M, y);
  y += 8;

  // ---- Readiness indicator (5 dots) ----
  const assessed = !!ssi.assessed && num(ssi.score) > 0;
  const filled = assessed
    ? Math.max(1, Math.min(5, Math.round(num(ssi.score) / 20)))
    : Math.max(1, Math.min(5, Math.ceil(missions.length / 2)));
  const basis = assessed ? 'Based on SSI™ assessment' : 'Based on projects completed';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...GREEN);
  doc.text('College Readiness', M, y);
  let dx = M + 42;
  for (let i = 0; i < 5; i++) {
    if (i < filled) {
      doc.setFillColor(...GOLD);
      doc.circle(dx, y - 1.4, 1.9, 'F');
    } else {
      doc.setDrawColor(190, 190, 190);
      doc.setLineWidth(0.4);
      doc.circle(dx, y - 1.4, 1.9, 'S');
    }
    dx += 6;
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GREY);
  doc.text(basis, dx + 2, y - 0.5);
  y += 8;

  // ---- Projects (missions solved) ----
  const MAX_PROJECTS = 6;
  if (missions.length && heading('Projects — Missions Solved')) {
    const shown = missions.slice(0, MAX_PROJECTS);
    for (const m of shown) {
      if (!room(10)) break;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(...BODY);
      const title = m.title || 'Untitled project';
      doc.text(doc.splitTextToSize(`•  ${title}`, W - 2 * M - 22), M, y);
      // meta on the right
      const tags = [m.clubKey, m.surgeStage, m.difficulty].filter(Boolean).map(pretty).join(' · ');
      if (tags) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(...GREY);
        doc.text(tags, W - M, y, { align: 'right' });
      }
      y += 4.6;
      const blurb = m.caption || m.content;
      if (blurb) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(90, 90, 90);
        const bl = doc.splitTextToSize(blurb, W - 2 * M - 4);
        doc.text(bl.slice(0, 2), M + 4, y);
        y += Math.min(bl.length, 2) * 4 + 1.5;
      } else {
        y += 1.5;
      }
    }
    if (missions.length > MAX_PROJECTS && room(6)) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(...GREY);
      doc.text(`+ ${missions.length - MAX_PROJECTS} more projects`, M + 4, y);
      y += 5;
    }
  }

  // ---- Character growth (SSI) ----
  if (assessed && heading('Character Growth · Founder Path')) {
    const ob = ssiBand(ssi.score, assessed);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...GOLD);
    doc.text(ob.name, M, y + 1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...GREY);
    doc.text(`Founder Path · band ${ob.index} of ${ob.total}`, M + 1, y + 6);
    y += 11;

    const first = timeline[0]?.scores || {};
    const last = timeline[timeline.length - 1]?.scores || {};
    const hasTrend = timeline.length >= 2;
    for (const [key, label] of SSI_DIMS) {
      if (!room(5.5)) break;
      const db = ssiBand(num(ssi.breakdown?.[key]));
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...BODY);
      doc.text(label, M + 4, y);
      doc.setTextColor(...GREY);
      const nameX = hasTrend ? W - M - 10 : W - M;
      doc.text(db.name, nameX, y, { align: 'right' });
      if (hasTrend) {
        const d = ssiBand(num(last[key])).index - ssiBand(num(first[key])).index;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(d > 0 ? 34 : d < 0 ? 180 : 140, d > 0 ? 139 : d < 0 ? 60 : 140, d > 0 ? 34 : 60);
        doc.text(d > 0 ? '▲' : d < 0 ? '▼' : '–', W - M, y, { align: 'right' });
      }
      y += 5;
    }
    if (hasTrend && room(5)) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(...GREY);
      doc.text('Movement shown since first assessment', M + 4, y);
      y += 5;
    }
  }

  // ---- Achievements ----
  if (achievements.length && heading('Achievements')) {
    const titles = achievements.map((a) => a.title).filter(Boolean);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BODY);
    const line = titles.join('  ·  ');
    const lines = doc.splitTextToSize(line, W - 2 * M);
    const fit = [];
    for (const l of lines) {
      if (!room(5)) break;
      fit.push(l);
      y += 4.6;
    }
    doc.text(fit, M, y - fit.length * 4.6);
  }

  // ---- Footer ----
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...GREY);
  const pid = data?.portfolio?.portfolioId || '';
  doc.text(
    `Generated via YoungPreneurs Innovation Platform  ·  youngpreneurs.ai  ·  ${pid}  ·  ${new Date().toLocaleDateString()}`,
    M,
    287
  );

  const safe = name.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'Student';
  doc.save(`College-Profile-${safe}.pdf`);
}
