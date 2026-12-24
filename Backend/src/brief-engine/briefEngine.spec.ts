import { buildBrief, buildStockBriefCard, sortBriefCards } from './buildBrief';
import { computeBriefFacts } from './calculations';
import { evaluateFlags } from './flags';
import { buildFactualSentence } from './sentence';
import { BriefCard, InstrumentInfo, PriceBar } from './types';

function makeBars(closes: number[], volumes?: number[], startDay = 1): PriceBar[] {
  return closes.map((close, idx) => {
    const day = String(startDay + idx).padStart(2, '0');
    return {
      date: `2026-11-${day}`,
      open: close,
      high: close + 2,
      low: close - 2,
      close,
      volume: volumes ? volumes[idx] : 1000,
    };
  });
}

const ALPHA: InstrumentInfo = {
  symbol: 'ALPHAENG',
  name: 'Alpha Engineering Ltd',
  sector: 'Capital Goods',
};

describe('brief-engine calculations', () => {
  it('computes close, day change %, volume ratio, and 20-day close high/low', () => {
    const prevCloses = [
      100, 102, 98, 95, 101, 103, 99, 100, 104, 105,
      100, 97, 96, 100, 102, 103, 101, 100, 99, 100,
    ];
    const prevVolumes = Array(20).fill(1000);
    const bars = makeBars([...prevCloses, 103.2], [...prevVolumes, 2600]);
    const today = bars[20];
    const prev20 = bars.slice(0, 20);

    const facts = computeBriefFacts(today, prev20);

    expect(facts.close).toBe(103.2);
    expect(facts.previousClose).toBe(100);
    expect(facts.dayChangePct).toBeCloseTo(3.2, 5);
    expect(facts.avgVolume20d).toBe(1000);
    expect(facts.volumeRatio).toBeCloseTo(2.6, 5);
    // Uses previous 20 closes (max 105, min 95), not intraday high/low (107 / 93)
    expect(facts.high20d).toBe(105);
    expect(facts.low20d).toBe(95);
  });

  it('returns null volumeRatio when 20-day average volume is zero', () => {
    const bars = makeBars(Array(21).fill(100), Array(21).fill(0));
    const facts = computeBriefFacts(bars[20], bars.slice(0, 20));
    expect(facts.volumeRatio).toBeNull();
  });
});

describe('brief-engine flags', () => {
  const baseFacts = {
    close: 100,
    previousClose: 100,
    dayChangePct: 0,
    volume: 1000,
    avgVolume20d: 1000,
    volumeRatio: 1.0,
    high20d: 110,
    low20d: 90,
  };

  it('triggers Large move (critical) at >= 5% up or down', () => {
    expect(evaluateFlags({ ...baseFacts, dayChangePct: 5.0 })).toEqual([
      { code: 'large_move', label: 'Large move', level: 'critical' },
    ]);
    expect(evaluateFlags({ ...baseFacts, dayChangePct: -6.2 })).toEqual([
      { code: 'large_move', label: 'Large move', level: 'critical' },
    ]);
  });

  it('triggers Notable move (caution) between 2% (inclusive) and 5% (exclusive)', () => {
    expect(evaluateFlags({ ...baseFacts, dayChangePct: 2.0 })).toEqual([
      { code: 'notable_move', label: 'Notable move', level: 'caution' },
    ]);
    expect(evaluateFlags({ ...baseFacts, dayChangePct: -4.99 })).toEqual([
      { code: 'notable_move', label: 'Notable move', level: 'caution' },
    ]);
  });

  it('triggers Volume spike (caution) when volume ratio >= 2.0', () => {
    expect(evaluateFlags({ ...baseFacts, volumeRatio: 2.0 })).toEqual([
      { code: 'volume_spike', label: 'Volume spike', level: 'caution' },
    ]);
    expect(evaluateFlags({ ...baseFacts, volumeRatio: 1.99 })).toEqual([]);
  });

  it('triggers New 20-day high / low strictly beyond the 20-day close range', () => {
    expect(evaluateFlags({ ...baseFacts, close: 110.01 })).toEqual([
      { code: 'new_20d_high', label: 'New 20-day high', level: 'info' },
    ]);
    expect(evaluateFlags({ ...baseFacts, close: 110 })).toEqual([]);
    expect(evaluateFlags({ ...baseFacts, close: 89.99 })).toEqual([
      { code: 'new_20d_low', label: 'New 20-day low', level: 'info' },
    ]);
    expect(evaluateFlags({ ...baseFacts, close: 90 })).toEqual([]);
  });

  it('returns multiple flags together when multiple rules match', () => {
    const flags = evaluateFlags({
      ...baseFacts,
      close: 1412.71,
      dayChangePct: 3.2,
      volumeRatio: 2.64,
      high20d: 1385.55,
      low20d: 1274.0,
    });
    expect(flags.map((f) => f.code)).toEqual([
      'notable_move',
      'volume_spike',
      'new_20d_high',
    ]);
  });
});

describe('brief-engine sentence template', () => {
  it('formats the exact factual sentence for gains', () => {
    const sentence = buildFactualSentence('ALPHAENG', {
      close: 1412.71,
      previousClose: 1368.91,
      dayChangePct: 3.1996,
      volume: 468000,
      avgVolume20d: 177126,
      volumeRatio: 2.6422,
      high20d: 1385.55,
      low20d: 1274.0,
    });
    expect(sentence).toBe(
      'ALPHAENG closed at ₹1,412.71, up 3.20%, on 2.6 times its 20-day average volume.',
    );
  });

  it('formats down moves and omits volume clause when average volume is zero', () => {
    const sentence = buildFactualSentence('TEST', {
      close: 500,
      previousClose: 520,
      dayChangePct: -3.846,
      volume: 0,
      avgVolume20d: 0,
      volumeRatio: null,
      high20d: 530,
      low20d: 490,
    });
    expect(sentence).toBe('TEST closed at ₹500.00, down 3.85%.');
  });
});

describe('brief-engine history & ordering', () => {
  it('returns "Not enough history" and no flags when fewer than 21 trading days exist', () => {
    const bars = makeBars(Array(20).fill(100));
    const card = buildStockBriefCard(ALPHA, bars, '2026-11-20');

    expect(card.hasEnoughHistory).toBe(false);
    expect(card.statusMessage).toBe('Not enough history');
    expect(card.facts).toBeNull();
    expect(card.flags).toEqual([]);
    expect(card.highestLevel).toBe('none');
    expect(card.sentence).toBeNull();
  });

  it('orders cards by highest flag level then largest absolute day change', () => {
    const card = (
      symbol: string,
      highestLevel: BriefCard['highestLevel'],
      dayChangePct: number | null,
    ): BriefCard => ({
      symbol,
      name: symbol,
      sector: 'Test',
      date: '2026-11-21',
      hasEnoughHistory: dayChangePct !== null,
      facts:
        dayChangePct === null
          ? null
          : {
              close: 100,
              previousClose: 100,
              dayChangePct,
              volume: 1000,
              avgVolume20d: 1000,
              volumeRatio: 1,
              high20d: 110,
              low20d: 90,
            },
      flags: [],
      highestLevel,
      sentence: null,
    });

    const sorted = sortBriefCards([
      card('NONE', 'none', 0.5),
      card('NOHIST', 'none', null),
      card('CAUTION_SMALL', 'caution', 2.2),
      card('CRITICAL_UP', 'critical', 5.1),
      card('INFO_ONLY', 'info', 1.1),
      card('CRITICAL_DOWN', 'critical', -7.4),
      card('CAUTION_BIG', 'caution', -3.9),
    ]);

    expect(sorted.map((c) => c.symbol)).toEqual([
      'CRITICAL_DOWN',
      'CRITICAL_UP',
      'CAUTION_BIG',
      'CAUTION_SMALL',
      'INFO_ONLY',
      'NONE',
      'NOHIST',
    ]);
  });

  it('buildBrief produces complete ordered results', () => {
    const prev20 = Array(20).fill(100);
    const result = buildBrief(
      [
        {
          instrument: { symbol: 'SMALL', name: 'Small Ltd', sector: 'Auto' },
          bars: makeBars(Array(15).fill(50)),
        },
        {
          instrument: { symbol: 'BIGMOVE', name: 'Big Ltd', sector: 'IT' },
          bars: makeBars([...prev20, 108]),
        },
      ],
      '2026-11-21',
    );

    expect(result.date).toBe('2026-11-21');
    expect(result.cards[0].symbol).toBe('BIGMOVE');
    expect(result.cards[0].highestLevel).toBe('critical');
    expect(result.cards[1].symbol).toBe('SMALL');
    expect(result.cards[1].statusMessage).toBe('Not enough history');
  });
});
