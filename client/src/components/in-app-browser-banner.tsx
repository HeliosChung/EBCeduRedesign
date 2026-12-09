import { useState, useEffect } from "react";
import { ExternalLink, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const DISMISS_STORAGE_KEY = "ebc_inapp_banner_dismissed";
const IN_APP_UA_REGEX = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line|BAND|DaumApps/i;

export interface InAppEnvironment {
  isInApp: boolean;
  appName: string;
  isAndroid: boolean;
  isIOS: boolean;
}

export function detectInAppEnvironment(ua: string): InAppEnvironment {
  const isInApp = IN_APP_UA_REGEX.test(ua);
  let appName = "인앱 브라우저";
  if (/KAKAOTALK/i.test(ua)) appName = "카카오톡";
  else if (/NAVER/i.test(ua)) appName = "네이버 앱";
  else if (/Instagram/i.test(ua)) appName = "인스타그램";
  else if (/FBAN|FBAV/i.test(ua)) appName = "페이스북";
  else if (/Line/i.test(ua)) appName = "라인";

  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);

  return { isInApp, appName, isAndroid, isIOS };
}

export function buildAndroidChromeIntentUrl(currentUrl: string): string {
  const withoutProtocol = currentUrl.replace(/^https?:\/\//i, "");
  const scheme = /^http:\/\//i.test(currentUrl) ? "http" : "https";
  return `intent://${withoutProtocol}#Intent;scheme=${scheme};package=com.android.chrome;end`;
}

async function copyUrlToClipboard(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function InAppBrowserBanner() {
  const { toast } = useToast();
  const [env, setEnv] = useState<InAppEnvironment | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [iosGuideNotice, setIosGuideNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;
    try {
      if (window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1") {
        setDismissed(true);
        return;
      }
    } catch {
      // ignore restricted sessionStorage
    }
    const detected = detectInAppEnvironment(navigator.userAgent || "");
    if (detected.isInApp) {
      setEnv(detected);
    }
  }, []);

  if (!env || !env.isInApp || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const showCopyGuidance = async () => {
    const currentUrl = window.location.href;
    await copyUrlToClipboard(currentUrl);
    const guideText =
      "주소가 복사되었습니다. 하단 공유(□↑) 또는 우측 하단(⋮) 메뉴에서 'Safari / 기본 브라우저로 열기'를 선택해 주세요.";
    setIosGuideNotice(guideText);
    toast({
      title: "주소가 복사되었습니다",
      description: guideText,
    });
  };

  const handleOpenExternal = async () => {
    const currentUrl = window.location.href;

    if (env.isAndroid) {
      const intentUrl = buildAndroidChromeIntentUrl(currentUrl);
      try {
        window.location.href = intentUrl;
      } catch {
        await showCopyGuidance();
        return;
      }

      // If Chrome is unavailable and tab remains active after 1.2s, copy URL and guide user
      window.setTimeout(() => {
        if (document.visibilityState !== "hidden") {
          void showCopyGuidance();
        }
      }, 1200);
      return;
    }

    // iOS and other in-app browsers: auto-copy URL + show clear Safari/browser instruction
    await showCopyGuidance();
  };

  return (
    <div
      role="alert"
      data-testid="inapp-browser-banner"
      className="w-full max-w-full bg-[#3A1D1D] text-white border-b-[3px] border-[#FEE500] print:hidden"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 space-y-2.5">
        <div className="space-y-1 break-keep whitespace-normal leading-relaxed">
          <strong className="block text-sm sm:text-base font-extrabold text-[#FEE500] leading-snug">
            📱 {env.appName} 안에서 열리셨어요!
          </strong>
          <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
            강사 프로필 SNS 공유와 음성 메모·관리자 기능이 원활히 동작하려면 아래 노란 버튼을
            누르거나, 오른쪽 아래{" "}
            <strong className="text-[#FEE500] font-bold">
              점 세 개(⋮) → 다른 브라우저로 열기
            </strong>
            를 눌러 주세요.
          </p>
        </div>

        <div className="flex flex-wrap items-stretch gap-3">
          <button
            type="button"
            onClick={handleOpenExternal}
            data-testid="button-open-external-browser"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[48px] min-w-[48px] px-4 py-2.5 rounded-[10px] bg-[#FEE500] hover:bg-[#F5DC00] active:scale-[0.98] text-[#1B1815] border-2 border-[#D9B400] text-sm font-black shadow-sm transition-all cursor-pointer touch-manipulation break-keep whitespace-normal leading-snug"
          >
            <ExternalLink className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>외부 브라우저 열기</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            data-testid="button-close-inapp-banner"
            aria-label="인앱 브라우저 안내 닫기"
            className="inline-flex items-center justify-center gap-1 min-h-[48px] min-w-[68px] px-3.5 py-2.5 rounded-[10px] bg-white/10 hover:bg-white/20 active:scale-[0.98] text-white border border-white/30 text-sm font-semibold transition-all cursor-pointer touch-manipulation flex-shrink-0"
          >
            <X className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
            <span>닫기</span>
          </button>
        </div>

        {iosGuideNotice && (
          <div
            data-testid="inapp-ios-copy-guide"
            className="rounded-lg bg-black/30 border border-[#FEE500]/50 px-3 py-2.5 text-xs sm:text-sm text-[#FEE500] flex items-start gap-2 leading-snug break-keep"
          >
            <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#FEE500]" aria-hidden="true" />
            <span>{iosGuideNotice}</span>
          </div>
        )}
      </div>
    </div>
  );
}
