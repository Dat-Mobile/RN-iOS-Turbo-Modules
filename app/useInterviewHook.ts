import NativeInterviewModule, {
  InterviewEventsEmitter,
  FeatureFlagMap,
  FEATUREFLAG_DATA_CHANGED_EVENT,
} from "../specs/NativeInterviewModule";
import { useCallback, useEffect, useRef, useState } from "react";

export const useisEURSupportedFlagChange = () => {
  const [isEURSupported, setIsEURSupported] = useState<boolean | null>(null);

  useEffect(() => {
    // Subscribe to native feature flag emitter
    const sub = InterviewEventsEmitter.addListener(
      FEATUREFLAG_DATA_CHANGED_EVENT,
      (data: FeatureFlagMap) => {
        if (typeof data?.supportEUR === "boolean") {
          setIsEURSupported(data.supportEUR);
        }
      }
    );

    return () => {
      sub.remove();
    };
  }, []);

  return {
    isEURSupported,
  };
};

export const useFetchPriceList = () => {
  const { isEURSupported } = useisEURSupportedFlagChange();
  const [priceList, setPriceList] = useState<CryptoCurrency[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFlagRef = useRef<boolean | null>(null);

  const normalize = useCallback((raw: any[]): CryptoCurrency[] => {
    if (!Array.isArray(raw)) return [];
    return raw.map((item, index) => {
      const id = Number(item.id) || index + 1;
      const name = String(item.name || "");
      const usd = Number(item.usd ?? item.price) || 0;
      const eurVal = item.eur != null ? Number(item.eur) : undefined;
      const tags = Array.isArray(item.tags)
        ? item.tags.map((t: any) => String(t))
        : [];
      return { id, name, usd, eur: eurVal, tags };
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (!NativeInterviewModule) {
        if (__DEV__)
          console.warn("[useFetchPriceList] NativeInterviewModule unavailable");
        throw new Error("Native module not available");
      }
      const result = await NativeInterviewModule.fetchPriceList();

      // Native returns plain array (patched implementation). If future changes wrap in object, adjust here.
      const normalized = normalize((result as any) ?? []);
      setPriceList(normalized);
    } catch (e: any) {
      setError(e?.message || "Failed to load prices");
    } finally {
      setLoading(false);
    }
  }, [normalize]);

  // Refetch when flag changes (avoid duplicate initial run)
  useEffect(() => {
    if (lastFlagRef.current === isEURSupported) return;
    lastFlagRef.current = isEURSupported;
    fetchData();
  }, [isEURSupported, fetchData]);

  return {
    priceList,
    loading,
    error,
    refetch: fetchData,
  };
};

export interface CryptoCurrency {
  id: number;
  name: string;
  usd: number;
  eur?: number;
  tags: string[];
}
