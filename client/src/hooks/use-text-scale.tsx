import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export type TextScale = 100 | 115 | 130;

export const TEXT_SCALE_STEPS: readonly TextScale[] = [100, 115, 130] as const;
export const TEXT_SCALE_STORAGE_KEY = "ebc_text_scale";

export const TEXT_SCALE_LABELS: Record<TextScale, string> = {
  100: "기본",
  115: "크게",
  130: "아주 크게",
};

interface TextScaleContextValue {
  scale: TextScale;
  scaleLabel: string;
  setScale: (next: TextScale) => void;
  increase: () => void;
  decrease: () => void;
  reset: () => void;
  canIncrease: boolean;
  canDecrease: boolean;
}

const TextScaleContext = createContext<TextScaleContextValue | null>(null);

function readStoredScale(): TextScale {
  if (typeof window === "undefined") return 100;
  try {
    const raw = window.localStorage.getItem(TEXT_SCALE_STORAGE_KEY);
    if (raw === "115") return 115;
    if (raw === "130") return 130;
  } catch {
    // ignore storage restrictions
  }
  return 100;
}

function applyRootTextScale(scale: TextScale) {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  // 100% = 16px, 115% = 18.4px, 130% = 20.8px
  html.style.fontSize = `${scale}%`;
  html.dataset.textScale = String(scale);
}

export function TextScaleProvider({ children }: { children: ReactNode }) {
  const [scale, setScaleState] = useState<TextScale>(() => readStoredScale());

  useEffect(() => {
    applyRootTextScale(scale);
    try {
      window.localStorage.setItem(TEXT_SCALE_STORAGE_KEY, String(scale));
    } catch {
      // ignore storage errors
    }
  }, [scale]);

  const setScale = useCallback((next: TextScale) => {
    setScaleState(next);
  }, []);

  const increase = useCallback(() => {
    setScaleState((curr) => {
      const idx = TEXT_SCALE_STEPS.indexOf(curr);
      return idx < TEXT_SCALE_STEPS.length - 1 ? TEXT_SCALE_STEPS[idx + 1] : curr;
    });
  }, []);

  const decrease = useCallback(() => {
    setScaleState((curr) => {
      const idx = TEXT_SCALE_STEPS.indexOf(curr);
      return idx > 0 ? TEXT_SCALE_STEPS[idx - 1] : curr;
    });
  }, []);

  const reset = useCallback(() => {
    setScaleState(100);
  }, []);

  const currentIdx = TEXT_SCALE_STEPS.indexOf(scale);

  return (
    <TextScaleContext.Provider
      value={{
        scale,
        scaleLabel: TEXT_SCALE_LABELS[scale],
        setScale,
        increase,
        decrease,
        reset,
        canIncrease: currentIdx < TEXT_SCALE_STEPS.length - 1,
        canDecrease: currentIdx > 0,
      }}
    >
      {children}
    </TextScaleContext.Provider>
  );
}

export function useTextScale(): TextScaleContextValue {
  const ctx = useContext(TextScaleContext);
  if (!ctx) {
    throw new Error("useTextScale must be used within a TextScaleProvider");
  }
  return ctx;
}
