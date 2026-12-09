import type { FeeTier, TaxType, Weekday } from "@/services/api";
import { WEEKDAYS } from "@/services/api";

export interface ParsedMemoSuggestion {
  feeStandard?: string;
  feeTier?: FeeTier;
  taxType?: TaxType;
  availableDays: Weekday[];
  unavailableDays: Weekday[];
  regionHint?: string;
  summaryBlock: string;
  extractedCount: number;
}

const BROAD_REGIONS = [
  "서울",
  "수도권",
  "경기",
  "인천",
  "부산",
  "대구",
  "대전",
  "광주",
  "울산",
  "세종",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
  "전국",
];

const NEGATIVE_DAY_RE =
  /(불가|안\s*됨|안\s*돼|안\s*되|어렵|어려움|힘들|힘듦|수업|강의\s*있|고정|제외|빼고|못\s*함|못\s*해|바쁨|바빠|일정\s*있)/;
const POSITIVE_DAY_RE =
  /(가능|괜찮|됨|돼요|됩니다|오전|오후|비어|여유|선호|좋아|좋습|ok|출강\s*가능)/i;

const GREETING_NOISE_RE =
  /^(?:안녕하세요[.!~? ]*|안녕하십니까[.!~? ]*|반갑습니다[.!~? ]*|감사합니다[.!~? ]*|고맙습니다[.!~? ]*|수고하세요[.!~? ]*|수고하십니다[.!~? ]*|좋은\s*하루\s*되세요[.!~? ]*|네+[.!~? ]*|예+[.!~? ]*|알겠습니다[.!~? ]*|확인했습니다[.!~? ]*|[ㅋㅎㅠㅜ~!?.,\s]+)+$/;

function formatTodayKST(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Strip KakaoTalk export headers like "[홍길동] [오후 2:15]" or "2026년 12월 9일 수요일"
 */
function cleanKakaoLine(line: string): string {
  let s = line.trim();
  // Remove leading "[Sender] [오전/오후 12:34] "
  s = s.replace(/^\[[^\]]+\]\s*\[(?:오전|오후)\s*\d{1,2}:\d{2}\]\s*/g, "");
  // Remove standalone timestamps like "오전 10:25" or "14:30"
  s = s.replace(/^(?:오전|오후)\s*\d{1,2}:\d{2}\s*/g, "");
  // Remove KakaoTalk date separator lines
  if (/^-*\s*\d{4}년\s*\d{1,2}월\s*\d{1,2}일/.test(s)) return "";
  // Remove trailing emoticon noise
  s = s.replace(/[ㅋㅎ]{2,}|[~^]{2,}/g, " ").replace(/\s+/g, " ").trim();
  return s;
}

function extractDaysFromClause(clause: string): Weekday[] {
  const found = new Set<Weekday>();

  if (/평일/.test(clause)) {
    for (const d of ["월", "화", "수", "목", "금"] as Weekday[]) found.add(d);
  }
  if (/주말/.test(clause)) {
    found.add("토");
    found.add("일");
  }

  // Explicit "월요일", "화요일", ...
  for (const d of WEEKDAYS) {
    if (new RegExp(`${d}요일`).test(clause)) {
      found.add(d);
    }
  }

  // Compact multi-day groups like "월·수·금", "월,수", "월/수/금", "화목", "월수금"
  const groupMatches = clause.match(
    /(?:^|[\s([,])([월화수목금토일](?:[\s·,/&및]*[월화수목금토일])+)(?=$|[\s)\],.은는이가에도만요])/g,
  );
  if (groupMatches) {
    for (const grp of groupMatches) {
      for (const ch of grp) {
        if ((WEEKDAYS as readonly string[]).includes(ch)) {
          found.add(ch as Weekday);
        }
      }
    }
  }

  // Single day followed by Korean particle or schedule cue (e.g., "월은 불가", "화는 가능")
  for (const d of WEEKDAYS) {
    if (new RegExp(`(?:^|[\\s,(])${d}(?:요일|[은는이가에도만]|\\s*(?:오전|오후|가능|불가|안됨|수업))`).test(clause)) {
      found.add(d);
    }
  }

  return WEEKDAYS.filter((d) => found.has(d));
}

function inferFeeTier(manwon: number): FeeTier {
  if (manwon < 30) return "under_30";
  if (manwon <= 50) return "30_to_50";
  if (manwon <= 100) return "50_to_100";
  return "over_100";
}

export function parseAdminConversation(rawText: string): ParsedMemoSuggestion {
  const rawLines = rawText
    .split(/\r?\n/)
    .map(cleanKakaoLine)
    .filter(Boolean);
  const fullClean = rawLines.join("\n");

  // 1. Extract Fee & Tax info
  const feeParts: string[] = [];
  let detectedManwon: number | null = null;

  // Match patterns like "시간당 40만원", "2시간 70만", "회당 50만원", "300,000원", "40만원"
  const feeRegex =
    /(?:(시간당|1시간당|1시간|2시간|3시간|회당|1회당|특강|반일|종일|하루|강의당)\s*)?(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(만\s*원|만|원)/g;
  const seenFeeTokens = new Set<string>();
  let m: RegExpExecArray | null;

  while ((m = feeRegex.exec(fullClean)) !== null) {
    const unitPrefix = m[1] ? `${m[1]} ` : "";
    const numRaw = Number(m[2].replace(/,/g, ""));
    const currency = m[3].replace(/\s+/g, "");
    if (!Number.isFinite(numRaw) || numRaw <= 0) continue;

    // Filter out unlikely years/dates or tiny numbers when unit is bare "원"
    if (currency === "원" && numRaw < 50000) continue;
    if ((currency === "만" || currency === "만원") && numRaw > 2000) continue;

    const manwon = currency === "원" ? Math.round(numRaw / 10000) : numRaw;
    if (detectedManwon === null) {
      detectedManwon = manwon;
    }

    const formatted = `${unitPrefix}${manwon}만 원`;
    if (!seenFeeTokens.has(formatted)) {
      seenFeeTokens.add(formatted);
      feeParts.push(formatted);
    }
  }

  // Extract tax & travel/VAT qualifiers
  const has33 = /3\.3\s*%|원천\s*징수|사업\s*소득/.test(fullClean);
  const has88 = /8\.8\s*%|기타\s*소득/.test(fullClean);
  const hasTaxInvoice = /세금\s*계산서|계산서\s*발행|법인\s*계산서/.test(fullClean);

  let taxType: TaxType | undefined;
  if (hasTaxInvoice && (has33 || has88)) {
    taxType = "both";
  } else if (hasTaxInvoice) {
    taxType = "tax_invoice";
  } else if (has33) {
    taxType = "withholding_3_3";
  } else if (has88) {
    taxType = "other";
  }

  const qualifiers: string[] = [];
  if (/부가세\s*별도|vat\s*별도/i.test(fullClean)) qualifiers.push("부가세 별도");
  else if (/부가세\s*포함|vat\s*포함/i.test(fullClean)) qualifiers.push("부가세 포함");

  if (/(?:출장비|교통비)\s*별도/.test(fullClean)) qualifiers.push("출장비 별도");
  else if (/(?:출장비|교통비)\s*포함/.test(fullClean)) qualifiers.push("출장비 포함");
  else if (/출장비|교통비/.test(fullClean)) qualifiers.push("출장비 협의");

  if (has88) qualifiers.push("기타소득 8.8%");
  else if (has33 && !hasTaxInvoice) qualifiers.push("사업소득 3.3%");
  else if (hasTaxInvoice && !has33) qualifiers.push("세금계산서");

  let feeStandard: string | undefined;
  let feeTier: FeeTier | undefined;

  if (feeParts.length > 0) {
    feeStandard =
      qualifiers.length > 0
        ? `${feeParts.slice(0, 2).join(" / ")} (${qualifiers.join(", ")})`
        : feeParts.slice(0, 2).join(" / ");
    if (detectedManwon !== null) {
      feeTier = inferFeeTier(detectedManwon);
    }
  } else if (/강사료\s*협의|단가\s*협의|협의\s*가능/.test(fullClean)) {
    feeStandard = qualifiers.length > 0 ? `협의 가능 (${qualifiers.join(", ")})` : "협의 가능";
    feeTier = "negotiable";
  }

  // 2. Extract Available vs Unavailable Weekdays by clause context
  const availSet = new Set<Weekday>();
  const unavailSet = new Set<Weekday>();

  const clauses = fullClean
    .split(/(?:[\n.!?]+|\s*(?:하지만|다만|대신|근데|그런데|그러나)\s*)/)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const clause of clauses) {
    // Also split on ", " if clause has both negative & positive cues
    const subClauses =
      NEGATIVE_DAY_RE.test(clause) && POSITIVE_DAY_RE.test(clause)
        ? clause.split(/(?:,\s*|\s+이고\s+|\s+하고\s+|\s+인데\s+|\s+며\s+)/)
        : [clause];

    for (const sub of subClauses) {
      const days = extractDaysFromClause(sub);
      if (days.length === 0) continue;
      const isNeg = NEGATIVE_DAY_RE.test(sub);
      const isPos = POSITIVE_DAY_RE.test(sub);

      if (isNeg && !isPos) {
        for (const d of days) {
          unavailSet.add(d);
          availSet.delete(d);
        }
      } else if (isPos) {
        for (const d of days) {
          if (!unavailSet.has(d)) availSet.add(d);
        }
      }
    }
  }

  const availableDays = WEEKDAYS.filter((d) => availSet.has(d));
  const unavailableDays = WEEKDAYS.filter((d) => unavailSet.has(d));

  // 3. Extract Broad Region Hint
  const matchedRegions = BROAD_REGIONS.filter((r) => fullClean.includes(r));
  const regionHint =
    matchedRegions.length > 0 ? Array.from(new Set(matchedRegions)).slice(0, 3).join("·") : undefined;

  // 4. Build Concise Date-Stamped Summary Block
  const today = formatTodayKST();
  const meaningfulSentences = rawLines
    .flatMap((ln) => ln.split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.length >= 4 && !GREETING_NOISE_RE.test(s));

  const summaryLines: string[] = [`[${today} 통화/카톡 정리]`];
  if (feeStandard) summaryLines.push(`• 강사료: ${feeStandard}`);
  if (availableDays.length > 0 || unavailableDays.length > 0) {
    const dayParts: string[] = [];
    if (availableDays.length > 0) dayParts.push(`가능(${availableDays.join("·")})`);
    if (unavailableDays.length > 0) dayParts.push(`불가(${unavailableDays.join("·")})`);
    summaryLines.push(`• 일정: ${dayParts.join(" / ")}`);
  }
  if (regionHint) summaryLines.push(`• 지역: ${regionHint}`);

  const compactBody = meaningfulSentences
    .slice(0, 3)
    .join(" ")
    .slice(0, 180)
    .trim();
  if (compactBody) {
    summaryLines.push(`• 메모: ${compactBody}${meaningfulSentences.join(" ").length > 180 ? "…" : ""}`);
  }

  const extractedCount =
    (feeStandard ? 1 : 0) +
    (taxType ? 1 : 0) +
    (availableDays.length > 0 ? 1 : 0) +
    (unavailableDays.length > 0 ? 1 : 0) +
    (regionHint ? 1 : 0);

  return {
    feeStandard,
    feeTier,
    taxType,
    availableDays,
    unavailableDays,
    regionHint,
    summaryBlock: summaryLines.join("\n"),
    extractedCount,
  };
}

export function prependAdminMemoSummary(existingNotes: string, newBlock: string): string {
  const cleanExisting = existingNotes.trim();
  const cleanNew = newBlock.trim();
  if (!cleanNew) return cleanExisting;
  if (!cleanExisting) return cleanNew;
  return `${cleanNew}\n\n${cleanExisting}`;
}
