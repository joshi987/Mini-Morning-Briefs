import { BriefFacts, BriefFlag, FlagLevel } from './types';

export const LEVEL_RANK: Record<FlagLevel | 'none', number> = {
  critical: 3,
  caution: 2,
  info: 1,
  none: 0,
};

export function evaluateFlags(facts: BriefFacts): BriefFlag[] {
  const flags: BriefFlag[] = [];
  const absChange = Math.abs(facts.dayChangePct);

  if (absChange >= 5) {
    flags.push({
      code: 'large_move',
      label: 'Large move',
      level: 'critical',
    });
  } else if (absChange >= 2) {
    flags.push({
      code: 'notable_move',
      label: 'Notable move',
      level: 'caution',
    });
  }

  if (facts.volumeRatio !== null && facts.volumeRatio >= 2.0) {
    flags.push({
      code: 'volume_spike',
      label: 'Volume spike',
      level: 'caution',
    });
  }

  if (facts.close > facts.high20d) {
    flags.push({
      code: 'new_20d_high',
      label: 'New 20-day high',
      level: 'info',
    });
  }

  if (facts.close < facts.low20d) {
    flags.push({
      code: 'new_20d_low',
      label: 'New 20-day low',
      level: 'info',
    });
  }

  return flags;
}

export function getHighestFlagLevel(flags: BriefFlag[]): FlagLevel | 'none' {
  let highest: FlagLevel | 'none' = 'none';

  for (const flag of flags) {
    if (LEVEL_RANK[flag.level] > LEVEL_RANK[highest]) {
      highest = flag.level;
    }
  }

  return highest;
}
