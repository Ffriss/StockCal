"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ExchangeRate, ExchangeRateApiResponse } from "@/lib/exchange-rate/types";

export interface ExchangeRateState {
  rate: ExchangeRate | null;
  error: string | null;
  loading: boolean;
  fetchRate: () => void;
}

/** Fetches the USD→THB reference rate on demand through our own API route. */
export function useExchangeRate(onRate: (rate: ExchangeRate) => void): ExchangeRateState {
  const [rate, setRate] = useState<ExchangeRate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const onRateRef = useRef(onRate);
  useEffect(() => {
    onRateRef.current = onRate;
  }, [onRate]);

  const fetchRate = useCallback(async () => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    try {
      const res = await fetch("/api/exchange-rate", { cache: "no-store", signal: ac.signal });
      const body = (await res.json().catch(() => null)) as ExchangeRateApiResponse | null;
      if (body?.ok) {
        setRate(body.rate);
        setError(null);
        onRateRef.current(body.rate);
      } else {
        setError(body?.error.message ?? `ได้รับข้อมูลที่ไม่คาดคิด (HTTP ${res.status})`);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError("เครือข่ายขัดข้อง กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต");
    } finally {
      if (abortRef.current === ac) setLoading(false);
    }
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  return { rate, error, loading, fetchRate };
}
