export const config = {
  runtime: "edge",
};

/**
 * Legacy search_item (66 categories) -> New 8 Primary Category Slugs
 * Matches legacy_backup/docs/migration_audit.md 1:1
 */
const SEARCH_ITEM_TO_CATEGORY: Record<string, string> = {
  // 1. 리더십·커뮤니케이션
  "30": "leadership-comm",
  "31": "leadership-comm",
  "46": "leadership-comm",
  "47": "leadership-comm",
  "48": "leadership-comm",
  "71": "leadership-comm",
  // 2. 경영전략·트렌드
  "10": "strategy-trend",
  "20": "strategy-trend",
  "21": "strategy-trend",
  "22": "strategy-trend",
  "23": "strategy-trend",
  "44": "strategy-trend",
  "57": "strategy-trend",
  "73": "strategy-trend",
  "75": "strategy-trend",
  // 3. 영업·마케팅
  "11": "sales-marketing",
  "12": "sales-marketing",
  "13": "sales-marketing",
  "14": "sales-marketing",
  "62": "sales-marketing",
  "70": "sales-marketing",
  "79": "sales-marketing",
  "82": "sales-marketing",
  // 4. HR·조직문화
  "24": "hr-organization",
  "25": "hr-organization",
  "26": "hr-organization",
  "27": "hr-organization",
  "45": "hr-organization",
  "68": "hr-organization",
  "77": "hr-organization",
  "83": "hr-organization",
  "84": "hr-organization",
  // 5. CS·비즈니스 매너
  "32": "cs-manner",
  "33": "cs-manner",
  "43": "cs-manner",
  "49": "cs-manner",
  "50": "cs-manner",
  "72": "cs-manner",
  // 6. 금융·재무·보험
  "15": "finance-wealth",
  "16": "finance-wealth",
  "17": "finance-wealth",
  "18": "finance-wealth",
  "19": "finance-wealth",
  "61": "finance-wealth",
  "67": "finance-wealth",
  // 7. 인문·교양·명사특강
  "34": "humanities-star",
  "35": "humanities-star",
  "36": "humanities-star",
  "37": "humanities-star",
  "38": "humanities-star",
  "51": "humanities-star",
  "58": "humanities-star",
  "59": "humanities-star",
  "60": "humanities-star",
  "74": "humanities-star",
  // 8. 동기부여·웰빙·안전
  "28": "motivation-wellbeing",
  "29": "motivation-wellbeing",
  "39": "motivation-wellbeing",
  "40": "motivation-wellbeing",
  "41": "motivation-wellbeing",
  "52": "motivation-wellbeing",
  "55": "motivation-wellbeing",
  "56": "motivation-wellbeing",
  "81": "motivation-wellbeing",
  "85": "motivation-wellbeing",
  "86": "motivation-wellbeing",
};

const SUB_PAGE_MAP: Record<string, string> = {
  "41": "/apply#criteria",
  "42": "/apply#development",
  "44": "/apply#evaluation",
  "48": "/inquiry?type=urgent",
  "53": "/inquiry?type=unlisted_request",
  "56": "/apply#process",
};

const BBS_CODE_MAP: Record<string, string> = {
  free: "/inquiry",
  ins: "/resources?tab=materials",
  movie: "/resources?tab=videos",
  photogallery: "/resources?tab=gallery",
  presscenter: "/resources?tab=press",
  faq: "/faq",
  notice: "/notices",
  qna: "/inquiry?type=qna",
  account: "/about",
};

function extractIdxFromBoardData(boardData: string | null): string | null {
  if (!boardData) return null;
  const token = boardData.split("|")[0]?.trim();
  if (!token) return null;
  try {
    const pad = (4 - (token.length % 4)) % 4;
    const decoded = atob(token + "=".repeat(pad));
    const match = decoded.match(/(?:^|&)idx=(\d+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function resolveRedirectTarget(pathname: string, params: URLSearchParams): string {
  const lower = pathname.toLowerCase();

  // 1. instructor_view.php (?idx= or Base64 ?board_data=)
  if (lower.endsWith("/instructor_view.php")) {
    const directIdx = params.get("idx");
    const idx =
      directIdx && /^\d+$/.test(directIdx)
        ? directIdx
        : extractIdxFromBoardData(params.get("board_data"));
    return idx ? `/instructor/${idx}` : "/instructors";
  }

  // 2. instructor_total.php (?search_item=10..86)
  if (lower.endsWith("/instructor_total.php")) {
    const searchItem = params.get("search_item");
    if (searchItem && searchItem in SEARCH_ITEM_TO_CATEGORY) {
      return `/instructors/${SEARCH_ITEM_TO_CATEGORY[searchItem]}`;
    }
    return "/instructors";
  }

  // 3. Curated instructor lists
  if (lower.endsWith("/instructor_month.php")) return "/instructors?sort=featured";
  if (lower.endsWith("/instructor_new.php")) return "/instructors?sort=new";

  // 4. Booking & inquiry flows
  if (
    lower.endsWith("/app_list.php") ||
    lower.endsWith("/instructorappo.php") ||
    lower.endsWith("/mail_to_admin.php")
  ) {
    return "/inquiry";
  }
  if (lower.endsWith("/jjimlist.php")) return "/instructors";

  // 5. Instructor registration & policy subpages
  if (lower.endsWith("/instructor.php")) return "/apply";
  if (lower.endsWith("/sub_page.php")) {
    const pageIdx = params.get("page_idx") || "";
    return SUB_PAGE_MAP[pageIdx] || "/about";
  }

  // 6. Legacy boards (bbs_list.php?code=...)
  if (lower.endsWith("/bbs_list.php")) {
    const code = (params.get("code") || "").toLowerCase();
    return BBS_CODE_MAP[code] || "/resources";
  }

  // 7. Diary / Sitemap / Legacy auth / Index fallback
  if (lower.endsWith("/diary.php") || lower.endsWith("/diary.iframe.php")) return "/notices";
  if (lower.endsWith("/sitemap.php")) return "/about";

  return "/";
}

export default function handler(request: Request): Response {
  const url = new URL(request.url);
  const legacyPath = url.searchParams.get("legacyPath") || url.pathname;
  const target = resolveRedirectTarget(legacyPath, url.searchParams);
  const destination = new URL(target, url.origin).toString();

  return new Response(null, {
    status: 301,
    headers: {
      Location: destination,
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
}
