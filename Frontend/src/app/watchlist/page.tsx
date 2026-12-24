'use client';

import { useEffect, useState } from 'react';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { addToWatchlist, getInstruments, getWatchlist, removeFromWatchlist } from '@/lib/api';
import type { Instrument } from '@/types/brief';

export default function WatchlistPage() {
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [watched, setWatched] = useState<Set<string>>(new Set());
  const [busySymbol, setBusySymbol] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getInstruments(), getWatchlist()])
      .then(([allInstruments, watchlistItems]) => {
        if (active) {
          setInstruments(allInstruments);
          setWatched(new Set(watchlistItems.map((item) => item.symbol)));
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load stocks');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function toggleSymbol(symbol: string) {
    setBusySymbol(symbol);
    setError(null);
    try {
      if (watched.has(symbol)) {
        await removeFromWatchlist(symbol);
        setWatched((prev) => {
          const next = new Set(prev);
          next.delete(symbol);
          return next;
        });
      } else {
        await addToWatchlist(symbol);
        setWatched((prev) => new Set(prev).add(symbol));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setBusySymbol(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Watchlist</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Choose the stocks included in your morning brief.
          </p>
        </div>
        <LoadingSpinner
          title="Loading stocks..."
          subtitle="Fetching available instruments and your watchlist"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Watchlist</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Choose the stocks included in your morning brief.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <ul className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/[0.02]">
        {instruments.map((inst) => {
          const isWatched = watched.has(inst.symbol);
          const isBusy = busySymbol === inst.symbol;
          return (
            <li
              key={inst.symbol}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
            >
              <div>
                <p className="font-semibold text-slate-900">{inst.symbol}</p>
                <p className="text-sm text-slate-600">
                  {inst.name} · {inst.sector}
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => toggleSymbol(inst.symbol)}
                className={`inline-flex min-w-[96px] items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isWatched
                    ? 'border border-red-200 bg-white text-red-700 hover:border-red-300 hover:bg-red-50'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isBusy ? (
                  <>
                    <span
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 animate-spin rounded-full border-2 border-transparent ${
                        isWatched ? 'border-t-red-700' : 'border-t-white'
                      }`}
                    />
                    Saving
                  </>
                ) : isWatched ? (
                  'Remove'
                ) : (
                  '+ Add'
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
