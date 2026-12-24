'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BriefCard } from '@/components/BriefCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { getBrief } from '@/lib/api';
import { formatDisplayDate } from '@/lib/format';
import type { BriefResponse } from '@/types/brief';

export default function BriefPage() {
  const [brief, setBrief] = useState<BriefResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBrief()
      .then((data) => {
        if (active) {
          setBrief(data);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load brief');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Morning Brief</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Fact-only end-of-day summary for your watchlist.
          </p>
        </div>
        <LoadingSpinner
          title="Loading morning brief..."
          subtitle="Calculating prices, changes, and flags from the latest data"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error}
      </div>
    );
  }

  if (!brief) {
    return null;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Morning Brief</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Fact-only end-of-day summary for your watchlist.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
          Data as of {formatDisplayDate(brief.date)}
        </span>
      </div>

      {brief.cards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">Your watchlist is empty.</p>
          <Link
            href="/watchlist"
            className="mt-3 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Add stocks to watchlist
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {brief.cards.map((card) => (
            <BriefCard key={card.symbol} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}
