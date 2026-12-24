export type FlagLevel = 'critical' | 'caution' | 'info';

export interface Instrument {
  symbol: string;
  name: string;
  sector: string;
}

export interface WatchlistItem extends Instrument {
  addedAt: string;
}

export interface BriefFlag {
  code: string;
  label: string;
  level: FlagLevel;
}

export interface BriefFacts {
  close: number;
  previousClose: number;
  dayChangePct: number;
  volume: number;
  avgVolume20d: number;
  volumeRatio: number | null;
  high20d: number;
  low20d: number;
}

export interface BriefCard {
  symbol: string;
  name: string;
  sector: string;
  date: string;
  hasEnoughHistory: boolean;
  statusMessage?: string;
  facts: BriefFacts | null;
  flags: BriefFlag[];
  highestLevel: FlagLevel | 'none';
  sentence: string | null;
}

export interface BriefResponse {
  date: string;
  cards: BriefCard[];
}
