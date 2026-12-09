import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * 수행실적 기관 브랜드 로고 (인라인 SVG · 외부 이미지 링크 없음)
 * - 각 기관 대표 브랜드 컬러 기반의 워드마크/심볼 표현 (실적 소개용 식별 마크)
 * - viewBox 200x56 → h-14(56px) 영역에서 항상 선명하게 표시
 */
const VB_W = 200;
const VB_H = 56;

interface LogoProps {
  id: string;
  label: string;
  className?: string;
}

const FONT = "'Pretendard','Noto Sans KR','Malgun Gothic',sans-serif";

function T({
  x,
  y,
  size,
  fill,
  children,
  w,
  weight = 800,
  anchor = "start",
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  children: ReactNode;
  w: number;
  weight?: number;
  anchor?: "start" | "middle";
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      fontFamily={FONT}
      textAnchor={anchor}
      textLength={w}
      lengthAdjust="spacingAndGlyphs"
    >
      {children}
    </text>
  );
}

/** 심볼(좌) + 1~2줄 워드마크(우) 공통 레이아웃 */
function SymbolLock({
  symbol,
  line1,
  line2,
  color,
  w1,
  w2,
  sub,
}: {
  symbol: ReactNode;
  line1: string;
  line2?: string;
  color: string;
  w1: number;
  w2?: number;
  sub?: string;
}) {
  return (
    <>
      {symbol}
      {line2 ? (
        <>
          <T x={58} y={26} size={19} fill={color} w={w1}>
            {line1}
          </T>
          <T x={58} y={44} size={14} fill={sub ?? color} w={w2 ?? w1} weight={700}>
            {line2}
          </T>
        </>
      ) : (
        <T x={58} y={36} size={22} fill={color} w={w1}>
          {line1}
        </T>
      )}
    </>
  );
}

const Circle = ({ fill, children }: { fill: string; children?: ReactNode }) => (
  <g>
    <circle cx={28} cy={28} r={22} fill={fill} />
    {children}
  </g>
);

const LOGOS: Record<string, () => ReactNode> = {
  "samsung-group": () => (
    <>
      <ellipse cx={100} cy={28} rx={86} ry={22} fill="#1428A0" />
      <T x={100} y={35} size={19} fill="#fff" w={118} anchor="middle">
        SAMSUNG
      </T>
    </>
  ),
  "samsung-sds": () => (
    <>
      <ellipse cx={100} cy={28} rx={86} ry={22} fill="#1428A0" />
      <T x={100} y={34} size={17} fill="#fff" w={112} anchor="middle">
        SAMSUNG SDS
      </T>
    </>
  ),
  woongjin: () => (
    <SymbolLock
      color="#0B4EA2"
      line1="웅진그룹"
      line2="WOONGJIN"
      w1={110}
      w2={92}
      sub="#F26B21"
      symbol={
        <Circle fill="#F26B21">
          <path d="M16 22 L22 38 L28 26 L34 38 L40 22" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </Circle>
      }
    />
  ),
  kt: () => (
    <>
      <rect x={52} y={6} width={96} height={44} rx={10} fill="#E60012" />
      <T x={100} y={40} size={34} fill="#fff" w={58} anchor="middle" weight={900}>
        kt
      </T>
    </>
  ),
  nongshim: () => (
    <SymbolLock
      color="#D71920"
      line1="농심"
      line2="NONGSHIM"
      w1={64}
      w2={100}
      symbol={
        <Circle fill="#D71920">
          <path d="M28 12 C38 20 40 30 28 44 C16 30 18 20 28 12Z" fill="#fff" />
          <path d="M28 22 V42" stroke="#D71920" strokeWidth={2.4} strokeLinecap="round" />
        </Circle>
      }
    />
  ),
  "ssangyong-cne": () => (
    <SymbolLock
      color="#00549F"
      line1="쌍용C&E"
      line2="SSANGYONG C&E"
      w1={120}
      w2={128}
      sub="#E5002B"
      symbol={
        <g>
          <rect x={6} y={6} width={44} height={44} rx={8} fill="#00549F" />
          <path d="M16 36 L28 14 L40 36 Z" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinejoin="round" />
          <circle cx={28} cy={33} r={3.4} fill="#E5002B" />
        </g>
      }
    />
  ),
  "jy-yeongdong": () => (
    <SymbolLock
      color="#0F3D6E"
      line1="제이영동"
      line2="고속도로 JY EXPRESSWAY"
      w1={110}
      w2={134}
      sub="#2F8F5B"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#0F3D6E" />
          <path d="M20 46 L25 10 H31 L36 46Z" fill="#fff" opacity={0.95} />
          <path d="M28 14 V20 M28 25 V31 M28 36 V42" stroke="#0F3D6E" strokeWidth={2.6} />
        </g>
      }
    />
  ),
  "kyobo-life": () => (
    <SymbolLock
      color="#1B4E9B"
      line1="교보생명"
      line2="KYOBO LIFE"
      w1={96}
      w2={88}
      sub="#F58220"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#1B4E9B" />
          <path d="M18 18 H38 M18 18 V38 M18 28 H34" stroke="#fff" strokeWidth={4.6} strokeLinecap="round" fill="none" />
          <circle cx={36} cy={38} r={3.6} fill="#F58220" />
        </g>
      }
    />
  ),
  "hanwha-life": () => (
    <SymbolLock
      color="#F37321"
      line1="한화생명"
      line2="HANWHA LIFE"
      w1={96}
      w2={92}
      sub="#555"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#F37321" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={14 + i * 10} y={28 - 14 + (i === 1 ? -2 : 2)} width={6} height={28 - (i === 1 ? 2 : 6)} rx={3} fill="#fff" transform={`rotate(${(i - 1) * 12} ${17 + i * 10} 28)`} />
          ))}
        </g>
      }
    />
  ),
  "allianz-pca": () => (
    <>
      <rect x={10} y={8} width={86} height={40} rx={6} fill="#003781" />
      <T x={53} y={36} size={22} fill="#fff" w={70} anchor="middle" weight={800}>
        Allianz
      </T>
      <T x={108} y={25} size={16} fill="#003781" w={80} weight={800}>
        PCA생명
      </T>
      <T x={108} y={42} size={13} fill="#6B7280" w={80} weight={700}>
        PCA LIFE
      </T>
    </>
  ),
  "shinhan-bank": () => (
    <SymbolLock
      color="#0046FF"
      line1="신한은행"
      line2="SHINHAN BANK"
      w1={98}
      w2={106}
      sub="#5B6B8C"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#0046FF" />
          <circle cx={28} cy={28} r={11} fill="none" stroke="#fff" strokeWidth={4} />
          <path d="M28 6 V50" stroke="#0046FF" strokeWidth={3} />
          <path d="M28 6 V50" stroke="#fff" strokeWidth={0} />
        </g>
      }
    />
  ),
  "hana-bank": () => (
    <SymbolLock
      color="#008485"
      line1="하나은행"
      line2="HANA BANK"
      w1={98}
      w2={86}
      sub="#E5002B"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#008485" />
          <path d="M28 10 C36 18 36 26 28 32 C20 26 20 18 28 10Z" fill="#fff" />
          <path d="M14 30 C22 30 26 36 28 46 C22 44 14 40 14 30Z" fill="#fff" opacity={0.9} />
          <path d="M42 30 C34 30 30 36 28 46 C34 44 42 40 42 30Z" fill="#E5002B" opacity={0.95} />
        </g>
      }
    />
  ),
  kotra: () => (
    <>
      <rect x={14} y={8} width={172} height={40} rx={6} fill="#003876" />
      <T x={100} y={37} size={26} fill="#fff" w={118} anchor="middle" weight={900}>
        KOTRA
      </T>
      <rect x={14} y={42} width={172} height={6} fill="#E60012" />
    </>
  ),
  mic: () => (
    <SymbolLock
      color="#1D3A6B"
      line1="정보통신부"
      line2="MINISTRY OF ICT"
      w1={118}
      w2={120}
      sub="#6B7280"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#fff" stroke="#1D3A6B" strokeWidth={3} />
          <path d="M10 28 A18 18 0 0 1 46 28 A9 9 0 0 1 28 28 A9 9 0 0 0 10 28Z" fill="#CD2E3A" />
          <path d="M46 28 A18 18 0 0 1 10 28 A9 9 0 0 1 28 28 A9 9 0 0 0 46 28Z" fill="#0047A0" />
        </g>
      }
    />
  ),
  ktr: () => (
    <>
      <rect x={8} y={8} width={44} height={40} rx={8} fill="#00A3A1" />
      <path d="M18 38 L18 18 M18 28 L32 18 M18 28 L32 38" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
      <T x={62} y={32} size={28} fill="#00518F" w={64} weight={900}>
        KTR
      </T>
      <T x={62} y={47} size={10} fill="#6B7280" w={128} weight={700}>
        한국화학융합시험연구원
      </T>
    </>
  ),
  "gj-foundation": () => (
    <SymbolLock
      color="#0C7A4B"
      line1="광주경제진흥"
      line2="상생일자리재단"
      w1={122}
      w2={122}
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#0C7A4B" />
          <path d="M28 44 C16 38 16 22 28 12 C40 22 40 38 28 44Z" fill="#fff" />
          <path d="M28 18 V40" stroke="#0C7A4B" strokeWidth={2.4} strokeLinecap="round" />
        </g>
      }
    />
  ),
  "sbiz-edu": () => (
    <SymbolLock
      color="#E8590C"
      line1="소상공인"
      line2="교육진흥원"
      w1={98}
      w2={98}
      sub="#1F3A5F"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#E8590C" />
          <path d="M14 22 H42 L40 32 H16Z" fill="#fff" />
          <rect x={17} y={32} width={22} height={10} fill="#fff" opacity={0.85} />
          <rect x={25} y={35} width={6} height={7} fill="#E8590C" />
        </g>
      }
    />
  ),
  "gangseo-care": () => (
    <SymbolLock
      color="#D6336C"
      line1="강서나눔"
      line2="돌봄센터"
      w1={98}
      w2={80}
      sub="#1F3A5F"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#D6336C" />
          <path d="M28 40 C14 31 16 19 24 19 C26 19 28 21 28 23 C28 21 30 19 32 19 C40 19 42 31 28 40Z" fill="#fff" />
        </g>
      }
    />
  ),
  "kyobo-book": () => (
    <SymbolLock
      color="#0B5D3B"
      line1="교보문고"
      line2="KYOBO BOOK CENTRE"
      w1={98}
      w2={130}
      sub="#1B4E9B"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#0B5D3B" />
          <path d="M14 18 C21 16 25 18 28 21 C31 18 35 16 42 18 V40 C35 38 31 40 28 43 C25 40 21 38 14 40Z" fill="#fff" />
          <path d="M28 21 V43" stroke="#0B5D3B" strokeWidth={2} />
        </g>
      }
    />
  ),
  hanyang: () => (
    <SymbolLock
      color="#0E4A84"
      line1="한양대학교"
      line2="HANYANG UNIVERSITY"
      w1={118}
      w2={134}
      sub="#6B7280"
      symbol={
        <g>
          <path d="M28 4 L48 11 V28 C48 40 38 48 28 52 C18 48 8 40 8 28 V11Z" fill="#0E4A84" />
          <path d="M18 24 L22 17 L28 22 L34 17 L38 24 L36 36 H20Z" fill="#fff" />
          <circle cx={28} cy={29} r={3} fill="#0E4A84" />
        </g>
      }
    />
  ),
  knut: () => (
    <SymbolLock
      color="#00508C"
      line1="한국교통대"
      line2="KOREA NATIONAL UNIV. OF TRANSPORTATION"
      w1={116}
      w2={136}
      sub="#6B7280"
      symbol={
        <g>
          <circle cx={28} cy={28} r={22} fill="#00508C" />
          <path d="M12 34 C20 26 28 26 44 22" stroke="#7FD18B" strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d="M14 40 H42" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <circle cx={22} cy={18} r={4} fill="#fff" />
        </g>
      }
    />
  ),
};

export default function ClientLogoBadge({ id, label, className }: LogoProps) {
  const render = LOGOS[id];
  return (
    <svg
      role="img"
      aria-label={`${label} 로고`}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={cn("h-14 w-auto max-w-full", className)}
      preserveAspectRatio="xMidYMid meet"
      data-testid={`logo-${id}`}
    >
      {render ? render() : <T x={100} y={34} size={20} fill="#0C4DA2" w={150} anchor="middle">{label}</T>}
    </svg>
  );
}
