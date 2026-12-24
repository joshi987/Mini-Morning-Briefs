import type { FlagLevel } from '@/types/brief';

const LEVEL_STYLES: Record<FlagLevel, string> = {
  critical: 'bg-red-100 text-red-800 border-red-200',
  caution: 'bg-amber-100 text-amber-800 border-amber-200',
  info: 'bg-blue-100 text-blue-800 border-blue-200',
};

interface FlagBadgeProps {
  label: string;
  level: FlagLevel;
}

export function FlagBadge({ label, level }: FlagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${LEVEL_STYLES[level]}`}
    >
      {label}
    </span>
  );
}
