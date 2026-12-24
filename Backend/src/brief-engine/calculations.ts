import { BriefFacts, PriceBar } from './types';

export const HISTORY_DAYS_REQUIRED = 21; // brief date + 20 previous trading days
export const LOOKBACK_DAYS = 20;

export function calculateDayChangePct(close: number, previousClose: number): number {
  return ((close - previousClose) / previousClose) * 100;
}

export function calculateAverageVolume(previousBars: PriceBar[]): number {
  const total = previousBars.reduce((sum, bar) => sum + bar.volume, 0);
  return total / previousBars.length;
}

export function calculateVolumeRatio(volume: number, avgVolume20d: number): number | null {
  if (avgVolume20d <= 0) {
    return null;
  }
  return volume / avgVolume20d;
}

export function calculate20DayCloseRange(previousBars: PriceBar[]): {
  high20d: number;
  low20d: number;
} {
  let high20d = previousBars[0].close;
  let low20d = previousBars[0].close;

  for (const bar of previousBars) {
    if (bar.close > high20d) {
      high20d = bar.close;
    }
    if (bar.close < low20d) {
      low20d = bar.close;
    }
  }

  return { high20d, low20d };
}

export function computeBriefFacts(today: PriceBar, previous20Bars: PriceBar[]): BriefFacts {
  const previousBar = previous20Bars[previous20Bars.length - 1];
  const avgVolume20d = calculateAverageVolume(previous20Bars);
  const { high20d, low20d } = calculate20DayCloseRange(previous20Bars);

  return {
    close: today.close,
    previousClose: previousBar.close,
    dayChangePct: calculateDayChangePct(today.close, previousBar.close),
    volume: today.volume,
    avgVolume20d,
    volumeRatio: calculateVolumeRatio(today.volume, avgVolume20d),
    high20d,
    low20d,
  };
}
