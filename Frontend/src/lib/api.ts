const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'
).replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.message) {
        message = Array.isArray(data.message) ? data.message.join(', ') : String(data.message);
      }
    } catch {
      // keep default status message
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

import type { BriefResponse, Instrument, WatchlistItem } from '@/types/brief';

export function getInstruments(): Promise<Instrument[]> {
  return request<Instrument[]>('/instruments');
}

export function getWatchlist(): Promise<WatchlistItem[]> {
  return request<WatchlistItem[]>('/watchlist');
}

export function addToWatchlist(symbol: string): Promise<WatchlistItem> {
  return request<WatchlistItem>('/watchlist', {
    method: 'POST',
    body: JSON.stringify({ symbol }),
  });
}

export function removeFromWatchlist(symbol: string): Promise<{ removed: string }> {
  return request<{ removed: string }>(`/watchlist/${encodeURIComponent(symbol)}`, {
    method: 'DELETE',
  });
}

export function getBrief(date?: string): Promise<BriefResponse> {
  const query = date ? `?date=${encodeURIComponent(date)}` : '';
  return request<BriefResponse>(`/brief${query}`);
}
