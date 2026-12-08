/** USD→THB reference rate as returned by GET /api/exchange-rate. */
export interface ExchangeRate {
  base: "USD";
  quote: "THB";
  /** THB per 1 USD. */
  rate: number;
  /** Reference date of the rate (YYYY-MM-DD), as reported by the source. */
  date: string;
  /** When our server fetched it (ISO). */
  fetchedAt: string;
  source: string;
  sourceUrl: string;
}

export type ExchangeRateApiResponse =
  | { ok: true; rate: ExchangeRate; cached: boolean }
  | { ok: false; error: { message: string } };
