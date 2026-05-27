import { useCallback, useEffect, useMemo, useState } from "react";
import type { CalculatorInputs, LumpSum } from "../types";
import { projectBalance } from "../lib/finance";
import { DEFAULT_INPUTS, decodeInputs, encodeInputs } from "../lib/urlState";

function readInputsFromLocation(): CalculatorInputs {
  if (typeof window === "undefined") return DEFAULT_INPUTS;
  return decodeInputs(new URLSearchParams(window.location.search));
}

function writeInputsToLocation(inputs: CalculatorInputs) {
  if (typeof window === "undefined") return;
  const params = encodeInputs(inputs);
  const newUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", newUrl);
}

let lumpSumIdCounter = 0;
function nextLumpSumId(): string {
  lumpSumIdCounter += 1;
  return `ls-${Date.now()}-${lumpSumIdCounter}`;
}

export function useCalculator() {
  const [inputs, setInputs] = useState<CalculatorInputs>(() => {
    const initial = readInputsFromLocation();
    return {
      ...initial,
      lumpSums: initial.lumpSums.map((ls) => ({ ...ls, id: ls.id ?? nextLumpSumId() })),
    };
  });

  useEffect(() => {
    writeInputsToLocation(inputs);
  }, [inputs]);

  const setField = useCallback(
    <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => {
      setInputs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const addLumpSum = useCallback((lump?: Partial<LumpSum>) => {
    setInputs((prev) => ({
      ...prev,
      lumpSums: [
        ...prev.lumpSums,
        {
          id: nextLumpSumId(),
          year: lump?.year ?? Math.max(1, Math.min(prev.years, 5)),
          amount: lump?.amount ?? 1000,
        },
      ],
    }));
  }, []);

  const updateLumpSum = useCallback((id: string, patch: Partial<LumpSum>) => {
    setInputs((prev) => ({
      ...prev,
      lumpSums: prev.lumpSums.map((ls) =>
        ls.id === id ? { ...ls, ...patch } : ls
      ),
    }));
  }, []);

  const removeLumpSum = useCallback((id: string) => {
    setInputs((prev) => ({
      ...prev,
      lumpSums: prev.lumpSums.filter((ls) => ls.id !== id),
    }));
  }, []);

  const applyPreset = useCallback((preset: CalculatorInputs) => {
    setInputs({
      ...preset,
      lumpSums: preset.lumpSums.map((ls) => ({
        ...ls,
        id: ls.id ?? nextLumpSumId(),
      })),
    });
  }, []);

  const reset = useCallback(() => {
    setInputs({ ...DEFAULT_INPUTS, lumpSums: [] });
  }, []);

  const projection = useMemo(() => projectBalance(inputs), [inputs]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = encodeInputs(inputs);
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }, [inputs]);

  return {
    inputs,
    setField,
    addLumpSum,
    updateLumpSum,
    removeLumpSum,
    applyPreset,
    reset,
    projection,
    shareUrl,
  };
}
