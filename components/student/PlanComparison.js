'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Minus, Loader2 } from 'lucide-react';
import { COLUMNS, COMPARISON, SESSIONS_NOTE } from '@/lib/tiers';
import { startCheckout } from '@/lib/checkout';

/**
 * Feature comparison matrix (✓ / —) across the four packages:
 * Digital, Extended, Premium (self-select checkout) and Bespoke (Get Quotation).
 * Shared by the /student/plans page and the dashboard modal.
 *
 * Props: user, profile (Razorpay prefill), onSuccess(tier).
 */
export default function PlanComparison({ user, profile, onSuccess }) {
  const [loadingCol, setLoadingCol] = useState(null);

  const buy = (colId) => {
    setLoadingCol(colId);
    startCheckout(colId, {
      user,
      profile,
      onSuccess: (tier) => {
        setLoadingCol(null);
        onSuccess?.(tier);
      },
      onDismiss: () => setLoadingCol(null),
      onError: () => setLoadingCol(null),
    });
  };

  const colBg = (col, extra = '') =>
    col.recommended ? `bg-[#0E2A1B] ${extra}` : extra;

  return (
    <div className="overflow-x-auto -mx-2 px-2">
      <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-[#0A1E13] align-bottom p-3 w-[38%]">
              <span className="text-[#E5C872] text-[11px] font-bold uppercase tracking-[0.18em]">
                What&rsquo;s included
              </span>
            </th>
            {COLUMNS.map((col) => (
              <th
                key={col.id}
                className={`align-bottom p-3 text-center border-b border-[#1E5233]/40 ${colBg(
                  col,
                  'rounded-t-xl'
                )}`}
              >
                {col.recommended && (
                  <div className="mb-1.5 flex justify-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E5C872] text-[#0E2A1B] text-[9px] font-bold uppercase tracking-widest">
                      Recommended
                    </span>
                  </div>
                )}
                <div className="text-[#E5C872] text-xs font-bold uppercase tracking-wider">
                  {col.name}
                </div>
                <div className="text-white text-lg font-extrabold mt-1 leading-none">
                  {col.priceLabel}
                </div>
                <div className="text-white/45 text-[10px] mt-1">{col.priceNote}</div>
                <div className="mt-3">
                  {col.kind === 'buy' ? (
                    <button
                      onClick={() => buy(col.id)}
                      disabled={loadingCol !== null}
                      className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                        col.recommended
                          ? 'bg-[#E5C872] text-[#0E2A1B] hover:bg-[#D4AF37]'
                          : 'bg-[#1E5233] text-[#E5C872] hover:bg-[#2E7D46]'
                      }`}
                    >
                      {loadingCol === col.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> …
                        </>
                      ) : (
                        'Choose'
                      )}
                    </button>
                  ) : (
                    <Link
                      href="/contact"
                      className="block w-full py-2 rounded-lg text-xs font-bold text-center border border-[#E5C872]/40 text-[#E5C872] hover:bg-[#E5C872]/10 transition-colors"
                    >
                      Get quotation
                    </Link>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((section) => (
            <GroupBlock key={section.group} section={section} colBg={colBg} />
          ))}
        </tbody>
      </table>
      <p className="text-white/40 text-[11px] leading-relaxed mt-5 max-w-3xl">{SESSIONS_NOTE}</p>
    </div>
  );
}

function GroupBlock({ section, colBg }) {
  return (
    <>
      <tr>
        <td
          colSpan={1 + COLUMNS.length}
          className="pt-6 pb-2 px-3"
        >
          <span className="text-white/90 text-[13px] font-extrabold uppercase tracking-wider">
            {section.group}
          </span>
          {section.note && (
            <span className="block text-white/40 text-[11px] font-normal normal-case tracking-normal mt-0.5">
              {section.note}
            </span>
          )}
        </td>
      </tr>
      {section.rows.map((row) => (
        <tr key={row.label} className="group">
          <td className="sticky left-0 z-10 bg-[#0A1E13] p-3 border-t border-[#1E5233]/25 align-top">
            <div className="text-white/90 text-sm font-semibold">{row.label}</div>
            {row.sub && <div className="text-white/40 text-[11px] mt-0.5 leading-snug">{row.sub}</div>}
          </td>
          {COLUMNS.map((col, i) => (
            <td
              key={col.id}
              className={`p-3 border-t border-[#1E5233]/25 text-center align-middle ${colBg(col)}`}
            >
              {row.cells[i] ? (
                <Check className="w-4 h-4 text-[#E5C872] inline-block" strokeWidth={3} />
              ) : (
                <Minus className="w-4 h-4 text-white/20 inline-block" />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
