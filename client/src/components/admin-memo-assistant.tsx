import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Square,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  MessageSquareText,
  Zap,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  parseAdminConversation,
  prependAdminMemoSummary,
  type ParsedMemoSuggestion,
} from "@/lib/admin-memo-parser";
import {
  FEE_TIER_OPTIONS,
  TAX_TYPE_OPTIONS,
  type FeeTier,
  type TaxType,
  type Weekday,
} from "@/services/api";

export interface MemoAssistantPatch {
  feeStandard?: string;
  feeTier?: FeeTier;
  taxType?: TaxType;
  region?: string;
  addAvailableDays?: Weekday[];
  addUnavailableDays?: Weekday[];
  prependNote?: string;
}

interface AdminMemoAssistantProps {
  currentNotes: string;
  onApplyPatch: (patch: MemoAssistantPatch) => void;
}

interface QuickChipItem {
  label: string;
  patch: MemoAssistantPatch;
}

const QUICK_FIELD_CHIPS: QuickChipItem[] = [
  {
    label: "시간당 30만",
    patch: { feeStandard: "시간당 30만 원", feeTier: "30_to_50", prependNote: "• 강사료: 시간당 30만 원" },
  },
  {
    label: "시간당 50만",
    patch: { feeStandard: "시간당 50만 원", feeTier: "30_to_50", prependNote: "• 강사료: 시간당 50만 원" },
  },
  {
    label: "사업소득 3.3%",
    patch: { taxType: "withholding_3_3", prependNote: "• 정산: 사업소득 3.3% 원천징수" },
  },
  {
    label: "세금계산서 가능",
    patch: { taxType: "tax_invoice", prependNote: "• 정산: 세금계산서 발행 가능" },
  },
  {
    label: "월·수 대학수업 불가",
    patch: { addUnavailableDays: ["월", "수"], prependNote: "• 일정: 월·수 대학수업으로 출강 불가" },
  },
  {
    label: "화·목 가능",
    patch: { addAvailableDays: ["화", "목"], prependNote: "• 일정: 화·목 강의 가능" },
  },
  {
    label: "카톡 연락 선호",
    patch: { prependNote: "• 연락: 카카오톡 메시지 소통 선호" },
  },
];

type SpeechRecognitionCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, SpeechRecognitionCtor | undefined>;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default function AdminMemoAssistant({
  currentNotes,
  onApplyPatch,
}: AdminMemoAssistantProps) {
  const { toast } = useToast();
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [rawTranscript, setRawTranscript] = useState("");
  const [suggestion, setSuggestion] = useState<ParsedMemoSuggestion | null>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionCtor()));
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setIsListening(false);
    setInterimText("");
  };

  const startListening = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechSupported(false);
      toast({
        title: "음성 인식 미지원 브라우저",
        description: "Chrome, Edge, Safari 최신 버전에서 음성 받아쓰기를 지원합니다.",
        variant: "destructive",
      });
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = "ko-KR";
      rec.continuous = true;
      rec.interimResults = true;

      rec.onresult = (event: any) => {
        let finalChunk = "";
        let interimChunk = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalChunk += transcript + " ";
          } else {
            interimChunk += transcript;
          }
        }
        setInterimText(interimChunk.trim());
        if (finalChunk.trim()) {
          setRawTranscript((prev) => (prev ? `${prev.trim()} ${finalChunk.trim()}` : finalChunk.trim()));
        }
      };

      rec.onerror = (event: any) => {
        const code = event?.error;
        if (code === "not-allowed") {
          toast({
            title: "마이크 권한이 필요합니다",
            description: "브라우저 주소창의 마이크 권한을 허용해 주세요.",
            variant: "destructive",
          });
        } else if (code !== "no-speech" && code !== "aborted") {
          toast({
            title: "음성 인식 오류",
            description: `음성 인식 중 문제가 발생했습니다 (${code}).`,
            variant: "destructive",
          });
        }
        stopListening();
      };

      rec.onend = () => {
        setIsListening(false);
        setInterimText("");
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      stopListening();
      toast({
        title: "음성 인식을 시작할 수 없습니다",
        description: "마이크 연결 및 브라우저 권한을 확인해 주세요.",
        variant: "destructive",
      });
    }
  };

  const handleAnalyze = () => {
    const text = `${rawTranscript} ${interimText}`.trim();
    if (!text) {
      toast({
        title: "정리할 대화 내용을 입력해 주세요",
        description: "음성으로 말하거나 통화/카톡 내용을 붙여넣은 뒤 눌러주세요.",
        variant: "destructive",
      });
      return;
    }
    if (isListening) stopListening();
    const parsed = parseAdminConversation(text);
    setSuggestion(parsed);
  };

  const handleApplyAllSuggestion = () => {
    if (!suggestion) return;
    onApplyPatch({
      feeStandard: suggestion.feeStandard,
      feeTier: suggestion.feeTier,
      taxType: suggestion.taxType,
      region: suggestion.regionHint,
      addAvailableDays: suggestion.availableDays.length > 0 ? suggestion.availableDays : undefined,
      addUnavailableDays:
        suggestion.unavailableDays.length > 0 ? suggestion.unavailableDays : undefined,
      prependNote: suggestion.summaryBlock,
    });
    toast({
      title: "핵심 항목이 자동 반영되었습니다",
      description: "강사료·요일·날짜별 요약이 입력창에 적용되었습니다. [저장] 버튼을 눌러 확정하세요.",
    });
    setSuggestion(null);
    setRawTranscript("");
  };

  const handleApplySummaryOnly = () => {
    if (!suggestion) return;
    onApplyPatch({ prependNote: suggestion.summaryBlock });
    toast({
      title: "날짜별 요약이 메모 상단에 추가되었습니다",
      description: "하단 [저장] 버튼을 눌러 저장해 주세요.",
    });
    setSuggestion(null);
    setRawTranscript("");
  };

  const handleQuickChip = (chip: QuickChipItem) => {
    onApplyPatch(chip.patch);
    toast({
      title: `[${chip.label}] 태그 반영`,
      description: "해당 필드와 메모에 즉시 입력되었습니다.",
    });
  };

  const feeTierLabel = suggestion?.feeTier
    ? FEE_TIER_OPTIONS.find((f) => f.value === suggestion.feeTier)?.label
    : undefined;
  const taxTypeLabel = suggestion?.taxType
    ? TAX_TYPE_OPTIONS.find((t) => t.value === suggestion.taxType)?.label
    : undefined;

  return (
    <div
      className="rounded-xl border border-[#0C4DA2]/25 bg-white p-3.5 space-y-3"
      data-testid="admin-memo-assistant"
    >
      {/* 1. Voice Dictation Header & 48px+ Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0C4DA2]">
          <MessageSquareText className="w-4 h-4 flex-shrink-0" />
          <span>음성 메모 받아쓰기 · 통화/카톡 자동 정리</span>
        </div>

        <div className="flex items-center gap-2">
          {!isListening ? (
            <Button
              type="button"
              onClick={startListening}
              disabled={!speechSupported}
              data-testid="button-voice-start"
              className="min-h-[48px] min-w-[48px] px-4 bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-bold text-xs shadow-xs w-full sm:w-auto"
            >
              <Mic className="w-4 h-4 mr-1.5 flex-shrink-0" />
              🎤 음성으로 메모 남기기
            </Button>
          ) : (
            <Button
              type="button"
              onClick={stopListening}
              data-testid="button-voice-stop"
              className="min-h-[48px] min-w-[48px] px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm w-full sm:w-auto"
            >
              <span className="relative flex h-3 w-3 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
              </span>
              <Square className="w-3.5 h-3.5 mr-1.5 fill-current" />
              녹음 중… [중지]
            </Button>
          )}
        </div>
      </div>

      {/* Unsupported Browser Notice */}
      {!speechSupported && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span>
            현재 브라우저는 실시간 음성 인식을 지원하지 않습니다. Chrome / Edge / Safari 최신
            브라우저를 이용하시거나 아래 입력창에 카톡·통화 텍스트를 붙여넣어 자동 정리해 주세요.
          </span>
        </div>
      )}

      {/* Live Interim Transcript Indicator */}
      {isListening && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900 flex items-center gap-2 animate-pulse"
          aria-live="polite"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 flex-shrink-0" />
          <span className="font-medium">
            {interimText ? `인식 중: "${interimText}"` : "한국어로 말씀해 주세요… (예: 화·목 가능, 시간당 40만원, 세금계산서 가능)"}
          </span>
        </div>
      )}

      {/* 2. Paste / Voice Transcript Textarea + Auto-Parse Button */}
      <div className="space-y-2">
        <Textarea
          value={rawTranscript}
          onChange={(e) => setRawTranscript(e.target.value)}
          placeholder="여기에 음성 받아쓰기 내용이 입력되거나, 카카오톡 대화·통화 녹음 텍스트를 그대로 붙여넣으세요. (예: 안녕하세요 화요일 목요일은 가능하고 월수금은 대학수업 있어서 불가합니다. 시간당 40만원, 세금계산서 발행 가능, 출장비 별도)"
          className="min-h-[84px] bg-slate-50/70 text-xs leading-relaxed"
          data-testid="textarea-conversation-paste"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">
            강사료·세무(3.3%/8.8%/계산서)·가능/불가 요일·날짜별 요약을 자동 추출합니다.
          </span>
          <div className="flex items-center gap-2">
            {rawTranscript.trim() && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  onApplyPatch({
                    prependNote: prependAdminMemoSummary("", rawTranscript.trim()),
                  });
                  setRawTranscript("");
                  toast({ title: "받아쓰기 원문이 메모 상단에 추가되었습니다" });
                }}
                className="text-xs"
              >
                원문 그대로 메모에 넣기
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleAnalyze}
              data-testid="button-auto-summarize"
              className="min-h-[44px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-4"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              핵심 항목 자동 정리
            </Button>
          </div>
        </div>
      </div>

      {/* Extraction Suggestion Preview Card */}
      {suggestion && (
        <div
          className="rounded-xl border-2 border-emerald-300 bg-emerald-50/70 p-3.5 space-y-3 text-xs"
          data-testid="auto-parse-suggestion-card"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-emerald-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              대화에서 추출된 핵심 항목 ({suggestion.extractedCount}개 필드 감지)
            </div>
            <button
              type="button"
              onClick={() => setSuggestion(null)}
              aria-label="제안 닫기"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-md text-emerald-900/60 hover:bg-emerald-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {suggestion.feeStandard && (
              <div className="bg-white rounded-lg p-2.5 border border-emerald-200">
                <div className="text-[11px] text-muted-foreground">강사료 / 세무 제안</div>
                <div className="font-bold text-foreground mt-0.5">{suggestion.feeStandard}</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {feeTierLabel && (
                    <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">{feeTierLabel}</Badge>
                  )}
                  {taxTypeLabel && (
                    <Badge variant="outline" className="text-[10px]">{taxTypeLabel}</Badge>
                  )}
                </div>
              </div>
            )}

            {(suggestion.availableDays.length > 0 || suggestion.unavailableDays.length > 0) && (
              <div className="bg-white rounded-lg p-2.5 border border-emerald-200">
                <div className="text-[11px] text-muted-foreground">요일 일정 제안</div>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {suggestion.availableDays.map((d) => (
                    <span key={`sg-a-${d}`} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold">
                      가능:{d}
                    </span>
                  ))}
                  {suggestion.unavailableDays.map((d) => (
                    <span key={`sg-u-${d}`} className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold">
                      불가:{d}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg p-2.5 border border-emerald-200">
            <div className="text-[11px] text-muted-foreground mb-1">
              관리자 메모 최상단에 추가될 요약 (기존 {currentNotes.trim() ? "메모 보존" : "신규 기록"})
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs text-foreground leading-relaxed">
              {suggestion.summaryBlock}
            </pre>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleApplySummaryOnly}
              className="bg-white text-xs"
            >
              요약만 메모에 추가
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleApplyAllSuggestion}
              data-testid="button-apply-parsed-all"
              className="bg-[#0C4DA2] hover:bg-[#093B7E] text-white font-semibold text-xs"
            >
              추천 항목 일괄 반영
            </Button>
          </div>
        </div>
      )}

      {/* 3. Field Quick-Tag Chips (7 One-Tap Chips, min-h-[44px], gap-2) */}
      <div className="space-y-1.5 pt-2 border-t border-border/60">
        <div className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          외근 현장 원터치 단축 태그 (클릭 시 필드·메모 즉시 입력)
        </div>
        <div className="flex flex-wrap gap-2" data-testid="quick-field-chips">
          {QUICK_FIELD_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => handleQuickChip(chip)}
              data-testid={`quick-chip-${chip.label}`}
              className="min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full border border-border bg-slate-50 hover:bg-[#0C4DA2]/10 hover:border-[#0C4DA2]/50 hover:text-[#0C4DA2] text-xs font-medium text-foreground transition-colors active:scale-[0.98]"
            >
              + {chip.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
