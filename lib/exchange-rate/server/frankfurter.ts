import type { ExchangeRate } from "../types";

/**
 * Frankfurter: free, no API key. Daily reference rates published by the
 * European Central Bank (updated once per working day, not real-time).
 *   GET https://api.frankfurter.dev/v1/latest?base=USD&symbols=THB
 *   → { "amount": 1, "base": "USD", "date": "2026-12-07", "rates": { "THB": 33.855 } }
 * Docs: https://frankfurter.dev
 */

export class ExchangeRateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ExchangeRateError";
  }
}

interface FrankfurterLatest {
  base?: string;
  date?: string;
  rates?: Record<string, unknown>;
}

export async function fetchUsdThb(fetchFn: typeof fetch = fetch): Promise<ExchangeRate> {
  let res: Response;
  try {
    res = await fetchFn("https://api.frankfurter.dev/v1/latest?base=USD&symbols=THB", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new ExchangeRateError("ผู้ให้บริการอัตราแลกเปลี่ยนตอบสนองช้าเกินไป กรุณาลองใหม่อีกครั้ง");
    }
    throw new ExchangeRateError("ไม่สามารถเชื่อมต่อผู้ให้บริการอัตราแลกเปลี่ยนได้");
  }

  if (!res.ok) {
    throw new ExchangeRateError(`ผู้ให้บริการอัตราแลกเปลี่ยนแจ้งข้อผิดพลาด (HTTP ${res.status})`);
  }

  let body: FrankfurterLatest;
  try {
    body = (await res.json()) as FrankfurterLatest;
  } catch {
    throw new ExchangeRateError("ไม่สามารถอ่านข้อมูลอัตราแลกเปลี่ยนได้");
  }

  const rate = body.rates?.THB;
  if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0 || typeof body.date !== "string") {
    throw new ExchangeRateError("ข้อมูลอัตราแลกเปลี่ยนที่ได้รับไม่ถูกต้อง");
  }

  return {
    base: "USD",
    quote: "THB",
    rate,
    date: body.date,
    fetchedAt: new Date().toISOString(),
    source: "Frankfurter (ECB)",
    sourceUrl: "https://frankfurter.dev",
  };
}
