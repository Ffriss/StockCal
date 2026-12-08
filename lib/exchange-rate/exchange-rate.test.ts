import { describe, expect, it, vi } from "vitest";
import { ExchangeRateError, fetchUsdThb } from "./server/frankfurter";

/** Stubbed HTTP responses only; nothing here is presented as a real rate. */
function stubFetch(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
}

describe("Frankfurter USD→THB", () => {
  it("maps a latest-rates response", async () => {
    const r = await fetchUsdThb(stubFetch(200, { amount: 1, base: "USD", date: "2026-01-02", rates: { THB: 31.5 } }));
    expect(r).toMatchObject({ base: "USD", quote: "THB", rate: 31.5, date: "2026-01-02" });
  });

  it("rejects a missing or non-positive rate", async () => {
    await expect(fetchUsdThb(stubFetch(200, { date: "2026-01-02", rates: {} }))).rejects.toBeInstanceOf(ExchangeRateError);
    await expect(fetchUsdThb(stubFetch(200, { date: "2026-01-02", rates: { THB: 0 } }))).rejects.toBeInstanceOf(
      ExchangeRateError,
    );
  });

  it("maps HTTP errors", async () => {
    await expect(fetchUsdThb(stubFetch(500, {}))).rejects.toThrow(/HTTP 500/);
  });

  it("maps network failures", async () => {
    const f = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    await expect(fetchUsdThb(f)).rejects.toBeInstanceOf(ExchangeRateError);
  });
});
