import { FlagBadge } from '@/components/FlagBadge';
import { formatInr, formatPercent } from '@/lib/format';
import type { BriefCard as BriefCardType, FlagLevel } from '@/types/brief';

const BORDER_BY_LEVEL: Record<FlagLevel | 'none', string> = {
  critical: 'border-l-red-500',
  caution: 'border-l-amber-500',
  info: 'border-l-blue-500',
  none: 'border-l-slate-300',
};

interface BriefCardProps {
  card: BriefCardType;
}

export function BriefCard({ card }: BriefCardProps) {
  return (
    <article
      className={`rounded-xl border border-slate-200/90 border-l-4 bg-white p-4 shadow-sm ring-1 ring-slate-900/[0.02] sm:p-5 ${BORDER_BY_LEVEL[card.highestLevel]}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">{card.symbol}</h2>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {card.sector}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">{card.name}</p>
        </div>

        {card.flags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {card.flags.map((flag) => (
              <FlagBadge key={flag.code} label={flag.label} level={flag.level} />
            ))}
          </div>
        )}
      </div>

      {!card.hasEnoughHistory || !card.facts ? (
        <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
          {card.statusMessage ?? 'Not enough history'}
        </p>
      ) : (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50/90 px-3 py-2.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Close
              </dt>
              <dd className="mt-1 text-base font-bold tabular-nums text-slate-900">
                {formatInr(card.facts.close)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50/90 px-3 py-2.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Day change
              </dt>
              <dd
                className={`mt-1 text-base font-bold tabular-nums ${
                  card.facts.dayChangePct > 0
                    ? 'text-emerald-700'
                    : card.facts.dayChangePct < 0
                      ? 'text-red-700'
                      : 'text-slate-900'
                }`}
              >
                {formatPercent(card.facts.dayChangePct)}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50/90 px-3 py-2.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Volume ratio
              </dt>
              <dd className="mt-1 text-base font-bold tabular-nums text-slate-900">
                {card.facts.volumeRatio !== null ? `${card.facts.volumeRatio.toFixed(1)}×` : 'N/A'}
              </dd>
            </div>
            <div className="rounded-lg bg-slate-50/90 px-3 py-2.5">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                20d high / low
              </dt>
              <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-800">
                {formatInr(card.facts.high20d)} / {formatInr(card.facts.low20d)}
              </dd>
            </div>
          </dl>

          {card.sentence && (
            <p className="mt-4 border-t border-slate-100 pt-3 text-sm font-semibold leading-relaxed text-slate-900">
              {card.sentence}
            </p>
          )}
        </>
      )}
    </article>
  );
}
