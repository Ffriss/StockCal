import { connection } from "next/server";
import { RateLimiter, TtlCache } from "@/lib/stock-price/server/cache";
import { ExchangeRateError, fetchUsdThb } from "@/lib/exchange-rate/server/frankfurter";
import type { ExchangeRate, ExchangeRateApiResponse } from "@/lib/exchange-rate/types";

// ECB reference rates change once per working day, so an hour of caching is plenty.
const cache = new TtlCache<ExchangeRate>(60 * 60_000);
const limiter = new RateLimiter(30, 60_000);

function fail(message: string, status: number) {
  const body: ExchangeRateApiResponse = { ok: false, error: { message } };
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET() {
  await connection();

  const cached = cache.get("USD:THB");
  if (cached) {
    const body: ExchangeRateApiResponse = { ok: true, rate: cached, cached: true };
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  }

  if (limiter.tryAcquire() > 0) {
    return fail("มีการขออัตราแลกเปลี่ยนมากเกินไป กรุณารอสักครู่แล้วลองใหม่", 429);
  }

  try {
    const rate = await fetchUsdThb();
    cache.set("USD:THB", rate);
    const body: ExchangeRateApiResponse = { ok: true, rate, cached: false };
    return Response.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof ExchangeRateError) return fail(err.message, 502);
    console.error("[api/exchange-rate] unexpected error", err);
    return fail("เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างดึงอัตราแลกเปลี่ยน", 502);
  }
}
