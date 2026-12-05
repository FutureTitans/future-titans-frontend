'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { payment } from '@/lib/api';
import { isStudent, getUser } from '@/lib/auth';
import PlanComparison from '@/components/student/PlanComparison';
import { hasInnovationClub, tierLabel } from '@/lib/tiers';
import { ArrowLeft, CheckCircle } from 'lucide-react';

export default function StudentPlansPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || !isStudent()) {
      router.replace('/login');
      return;
    }
    setUser(u);
    payment
      .getPaymentStatus()
      .then((s) => setStatus(s))
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [router]);

  const currentTier = status?.tier || null;
  const isPaid = status?.isPaid;

  return (
    <div className="min-h-screen bg-[#08160D] text-white">
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg,#E5C872 0,#E5C872 1px,transparent 1px,transparent 14px)',
        }}
      />
      <div className="relative max-w-5xl mx-auto px-5 py-10">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-2 text-[#E5C872]/80 hover:text-[#E5C872] text-sm font-semibold mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#E5C872] tracking-tight">
          Choose your plan
        </h1>
        <p className="text-white/55 mt-2 max-w-2xl">
          One annual membership per learner. Pick the depth of engagement that fits you — you can
          start with Digital and upgrade later.
        </p>

        {loading ? (
          <div className="mt-10 text-white/50">Loading…</div>
        ) : isPaid ? (
          <div className="mt-8 rounded-2xl border border-[#1E5233]/50 bg-[#0E2A1B] p-6">
            <div className="flex items-center gap-2 text-[#E5C872] font-bold">
              <CheckCircle className="w-5 h-5" />
              You're on the {tierLabel(currentTier)} plan.
            </div>
            <p className="text-white/55 text-sm mt-2">
              {hasInnovationClub(currentTier)
                ? 'Your plan includes the Advanced Innovation Club.'
                : 'Upgrade to Extended or Premium to unlock the Advanced Innovation Club.'}
            </p>
            {!hasInnovationClub(currentTier) && (
              <p className="text-white/40 text-xs mt-3">
                In-app upgrades between tiers are handled by our team for now — contact support to
                move up a tier.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-8">
            <PlanComparison
              user={user}
              onSuccess={() => router.push('/student/dashboard')}
            />
          </div>
        )}
      </div>
    </div>
  );
}
