import { BriefFacts } from './types';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatInr(amount: number): string {
  return `₹${inrFormatter.format(amount)}`;
}

export function buildFactualSentence(symbol: string, facts: BriefFacts): string {
  const closeText = formatInr(facts.close);
  const absPct = Math.abs(facts.dayChangePct).toFixed(2);

  let moveText: string;
  if (facts.dayChangePct > 0) {
    moveText = `up ${absPct}%`;
  } else if (facts.dayChangePct < 0) {
    moveText = `down ${absPct}%`;
  } else {
    moveText = 'unchanged';
  }

  if (facts.volumeRatio === null) {
    return `${symbol} closed at ${closeText}, ${moveText}.`;
  }

  const ratioText = facts.volumeRatio.toFixed(1);
  return `${symbol} closed at ${closeText}, ${moveText}, on ${ratioText} times its 20-day average volume.`;
}
