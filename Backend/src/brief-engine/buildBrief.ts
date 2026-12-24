import { computeBriefFacts, HISTORY_DAYS_REQUIRED, LOOKBACK_DAYS } from './calculations';
import { evaluateFlags, getHighestFlagLevel, LEVEL_RANK } from './flags';
import { buildFactualSentence } from './sentence';
import { BriefCard, BriefResult, InstrumentInfo, PriceBar } from './types';

export interface StockHistoryInput {
  instrument: InstrumentInfo;
  bars: PriceBar[];
}

export function buildStockBriefCard(
  instrument: InstrumentInfo,
  bars: PriceBar[],
  briefDate: string,
): BriefCard {
  const eligible = bars
    .filter((bar) => bar.date <= briefDate)
    .sort((a, b) => a.date.localeCompare(b.date));

  const today = eligible.find((bar) => bar.date === briefDate);

  if (!today || eligible.length < HISTORY_DAYS_REQUIRED) {
    return {
      symbol: instrument.symbol,
      name: instrument.name,
      sector: instrument.sector,
      date: briefDate,
      hasEnoughHistory: false,
      statusMessage: 'Not enough history',
      facts: null,
      flags: [],
      highestLevel: 'none',
      sentence: null,
    };
  }

  const todayIndex = eligible.length - 1;
  const previous20Bars = eligible.slice(todayIndex - LOOKBACK_DAYS, todayIndex);
  const facts = computeBriefFacts(today, previous20Bars);
  const flags = evaluateFlags(facts);
  const highestLevel = getHighestFlagLevel(flags);
  const sentence = buildFactualSentence(instrument.symbol, facts);

  return {
    symbol: instrument.symbol,
    name: instrument.name,
    sector: instrument.sector,
    date: briefDate,
    hasEnoughHistory: true,
    facts,
    flags,
    highestLevel,
    sentence,
  };
}

export function sortBriefCards(cards: BriefCard[]): BriefCard[] {
  return [...cards].sort((a, b) => {
    const levelDiff = LEVEL_RANK[b.highestLevel] - LEVEL_RANK[a.highestLevel];
    if (levelDiff !== 0) {
      return levelDiff;
    }

    const changeA = a.facts ? Math.abs(a.facts.dayChangePct) : -1;
    const changeB = b.facts ? Math.abs(b.facts.dayChangePct) : -1;
    if (changeB !== changeA) {
      return changeB - changeA;
    }

    return a.symbol.localeCompare(b.symbol);
  });
}

export function buildBrief(stocks: StockHistoryInput[], briefDate: string): BriefResult {
  const cards = stocks.map(({ instrument, bars }) =>
    buildStockBriefCard(instrument, bars, briefDate),
  );

  return {
    date: briefDate,
    cards: sortBriefCards(cards),
  };
}
