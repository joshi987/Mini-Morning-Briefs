export type FlagLevel = 'critical' | 'caution' | 'info';

export type FlagCode =
  | 'large_move'
  | 'notable_move'
  | 'volume_spike'
  | 'new_20d_high'
  | 'new_20d_low';

export interface PriceBar {
  date: string; // YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface InstrumentInfo {
  symbol: string;
  name: string;
  sector: string;
}

export interface BriefFlag {
  code: FlagCode;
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

export interface BriefResult {
  date: string;
  cards: BriefCard[];
}
