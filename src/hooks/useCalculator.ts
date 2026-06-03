import { useCallback, useEffect, useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { CalculatorInputs, LumpSum } from "../types";
import { projectBalance } from "../lib/finance";
import {
  DEFAULT_INPUTS,
  decodeCalculatorState,
  encodeCalculatorState,
} from "../lib/urlState";

function readCalculatorStateFromLocation() {
  if (typeof window === "undefined") {
    return {
      inputs: DEFAULT_INPUTS,
      compareEnabled: false,
      comparisonInputs: DEFAULT_INPUTS,
    };
  }
  return decodeCalculatorState(new URLSearchParams(window.location.search));
}

function writeCalculatorStateToLocation(
  inputs: CalculatorInputs,
  compareEnabled: boolean,
  comparisonInputs: CalculatorInputs
) {
  if (typeof window === "undefined") return;
  const params = encodeCalculatorState(inputs, compareEnabled, comparisonInputs);
  const newUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", newUrl);
}

let lumpSumIdCounter = 0;
function nextLumpSumId(): string {
  lumpSumIdCounter += 1;
  return `ls-${Date.now()}-${lumpSumIdCounter}`;
}

function hydrateInputs(inputs: CalculatorInputs): CalculatorInputs {
  return {
    ...inputs,
    lumpSums: inputs.lumpSums.map((ls) => ({
      ...ls,
      id: ls.id ?? nextLumpSumId(),
    })),
  };
}

function cloneInputs(inputs: CalculatorInputs): CalculatorInputs {
  return {
    ...inputs,
    lumpSums: inputs.lumpSums.map((ls) => ({
      ...ls,
      id: nextLumpSumId(),
    })),
  };
}

function addLumpSumTo(
  setScenarioInputs: Dispatch<SetStateAction<CalculatorInputs>>,
  lump?: Partial<LumpSum>
) {
  setScenarioInputs((prev) => ({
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
}

function updateLumpSumIn(
  setScenarioInputs: Dispatch<SetStateAction<CalculatorInputs>>,
  id: string,
  patch: Partial<LumpSum>
) {
  setScenarioInputs((prev) => ({
    ...prev,
    lumpSums: prev.lumpSums.map((ls) => (ls.id === id ? { ...ls, ...patch } : ls)),
  }));
}

function removeLumpSumFrom(
  setScenarioInputs: Dispatch<SetStateAction<CalculatorInputs>>,
  id: string
) {
  setScenarioInputs((prev) => ({
    ...prev,
    lumpSums: prev.lumpSums.filter((ls) => ls.id !== id),
  }));
}

export function useCalculator() {
  const [initialState] = useState(readCalculatorStateFromLocation);
  const [inputs, setInputs] = useState<CalculatorInputs>(() => {
    return hydrateInputs(initialState.inputs);
  });
  const [compareEnabled, setCompareEnabledState] = useState(
    initialState.compareEnabled
  );
  const [comparisonInputs, setComparisonInputs] = useState<CalculatorInputs>(() => {
    return hydrateInputs(initialState.comparisonInputs);
  });
  const [hasActivatedCompare, setHasActivatedCompare] = useState(
    initialState.compareEnabled
  );

  useEffect(() => {
    writeCalculatorStateToLocation(inputs, compareEnabled, comparisonInputs);
  }, [compareEnabled, comparisonInputs, inputs]);

  const setCompareEnabled = useCallback(
    (enabled: boolean) => {
      setCompareEnabledState(enabled);

      if (enabled && !hasActivatedCompare) {
        setComparisonInputs(cloneInputs(inputs));
        setHasActivatedCompare(true);
      }
    },
    [hasActivatedCompare, inputs]
  );

  const setField = useCallback(
    <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => {
      setInputs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const setComparisonField = useCallback(
    <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => {
      setComparisonInputs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const addLumpSum = useCallback((lump?: Partial<LumpSum>) => {
    addLumpSumTo(setInputs, lump);
  }, []);

  const updateLumpSum = useCallback((id: string, patch: Partial<LumpSum>) => {
    updateLumpSumIn(setInputs, id, patch);
  }, []);

  const removeLumpSum = useCallback((id: string) => {
    removeLumpSumFrom(setInputs, id);
  }, []);

  const addComparisonLumpSum = useCallback((lump?: Partial<LumpSum>) => {
    addLumpSumTo(setComparisonInputs, lump);
  }, []);

  const updateComparisonLumpSum = useCallback(
    (id: string, patch: Partial<LumpSum>) => {
      updateLumpSumIn(setComparisonInputs, id, patch);
    },
    []
  );

  const removeComparisonLumpSum = useCallback((id: string) => {
    removeLumpSumFrom(setComparisonInputs, id);
  }, []);

  const applyPreset = useCallback((preset: CalculatorInputs) => {
    setInputs(hydrateInputs(preset));
  }, []);

  const applyComparisonPreset = useCallback((preset: CalculatorInputs) => {
    setComparisonInputs(hydrateInputs(preset));
  }, []);

  const reset = useCallback(() => {
    setInputs(hydrateInputs(DEFAULT_INPUTS));
  }, []);

  const resetComparison = useCallback(() => {
    setComparisonInputs(hydrateInputs(DEFAULT_INPUTS));
  }, []);

  const projection = useMemo(() => projectBalance(inputs), [inputs]);
  const comparisonProjection = useMemo(
    () => projectBalance(comparisonInputs),
    [comparisonInputs]
  );

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = encodeCalculatorState(
      inputs,
      compareEnabled,
      comparisonInputs
    );
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }, [compareEnabled, comparisonInputs, inputs]);

  return {
    inputs,
    compareEnabled,
    setCompareEnabled,
    comparisonInputs,
    setField,
    setComparisonField,
    addLumpSum,
    updateLumpSum,
    removeLumpSum,
    addComparisonLumpSum,
    updateComparisonLumpSum,
    removeComparisonLumpSum,
    applyPreset,
    applyComparisonPreset,
    reset,
    resetComparison,
    projection,
    comparisonProjection,
    shareUrl,
  };
}
