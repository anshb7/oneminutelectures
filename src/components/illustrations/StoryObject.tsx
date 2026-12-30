import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Every story has one object from it, drawn in a 120×120 box. Original drawings, no logos, no faces.
 * A story without its own gets a plain book; to give it one, add an entry to OBJECTS.
 * An object means nothing by itself, so always show it next to the story's title or opening line.
 */

const INK = "#141414";
const LINE = { stroke: INK, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const BOOK = (
  <>
    <path d="M60 30 Q38 16 10 24 V94 Q38 86 60 100 Q82 86 110 94 V24 Q82 16 60 30 Z" fill="#f3e7d0" />
    <path d="M60 30 V100 M24 42 Q36 39 47 44 M24 56 Q36 53 47 58 M73 44 Q84 39 96 42 M73 58 Q84 53 96 56" fill="none" />
  </>
);

export const OBJECTS: Record<string, ReactNode> = {
  "big-mac-index-currency-prices": (
    <>
      <path d="M18 56 C18 24 102 24 102 56 Z" fill="#d8923a" />
      <path d="M14 62 q8 10 16 0 t16 0 t16 0 t16 0 t16 0 t12 0 v-6 H14 Z" fill="#6f9f5f" />
      <rect x="16" y="68" width="88" height="14" rx="7" fill="#7a4024" />
      <path d="M18 86 H102 V90 Q102 102 88 102 H32 Q18 102 18 90 Z" fill="#d8923a" />
    </>
  ),
  "irish-bank-strike-pubs": (
    <>
      <path d="M32 26 H88 L80 108 H40 Z" fill="#3a2119" />
      <path d="M32 26 H88 L86 46 H34 Z" fill="#fbeed2" />
      <path d="M28 26 Q30 12 44 16 Q52 6 64 14 Q78 8 82 18 Q94 18 92 28 Z" fill="#fbeed2" />
      <path d="M46 58 L49 92" stroke="#6b4a3c" />
    </>
  ),
  "nintendo-graphics-race": (
    <>
      <rect x="40" y="8" width="40" height="104" rx="10" fill="#f6f4ee" />
      <circle cx="60" cy="58" r="8" fill="#7fb0cc" />
      <path d="M52 78 H68 M52 88 H68" />
    </>
  ),
  "kodak-digital-profit-trap": (
    <>
      <path d="M44 34 L50 22 H72 L78 34" fill="#a2382d" />
      <rect x="12" y="34" width="96" height="64" rx="10" fill="#c4473a" />
      <circle cx="60" cy="72" r="19" fill="#e3b94f" />
      <circle cx="60" cy="72" r="9" fill={INK} />
      <rect x="82" y="42" width="16" height="9" rx="2" fill="#fbeed2" />
    </>
  ),
  "ozempic-ripple-effects": (
    <>
      <path d="M22 58 L10 32 H24 L40 52" fill="#4f73b8" />
      <path d="M22 52 H84 Q110 54 110 66 Q108 78 84 78 H40 Q24 76 22 52 Z" fill="#dfe9ff" />
      <path d="M50 68 H72 L46 98 H34 Z" fill="#4f73b8" />
      <path d="M46 61 H78" stroke="#4f73b8" strokeDasharray="0.1 8" strokeWidth="4" />
      <path d="M92 55 L104 59" />
    </>
  ),
  "house-music-dancing-in-sync": (
    <>
      <rect x="26" y="8" width="68" height="104" rx="8" fill="#775199" />
      <circle cx="60" cy="78" r="24" fill="#2b1a3d" />
      <circle cx="60" cy="78" r="11" fill="#d98a9f" />
      <circle cx="60" cy="32" r="12" fill="#2b1a3d" />
      <circle cx="60" cy="32" r="4" fill="#d98a9f" />
    </>
  ),
  "zara-responsive-supply-chain": (
    <>
      <rect x="8" y="30" width="66" height="56" rx="4" fill="#f6f4ee" />
      <rect x="16" y="62" width="22" height="16" fill="#d98a9f" />
      <path d="M74 46 H94 L112 66 V86 H74 Z" fill="#2f857f" />
      <circle cx="30" cy="90" r="11" fill="#444" />
      <circle cx="90" cy="90" r="11" fill="#444" />
      <path d="M82 52 H92 L102 65 H82 Z" fill="#dfe9ff" />
    </>
  ),
  "southwest-airlines-one-aircraft-type": (
    <>
      <path d="M56 40 L60 8 L64 40 Z" fill="#d8923a" />
      <path d="M6 68 L42 56 H78 L114 68 L78 76 H42 Z" fill="#d8923a" />
      <circle cx="60" cy="62" r="30" fill="#4f73b8" />
      <circle cx="24" cy="78" r="8" fill="#c4473a" />
      <circle cx="96" cy="78" r="8" fill="#c4473a" />
      <path d="M42 54 Q60 42 78 54 L74 62 H46 Z" fill="#dfe9ff" />
    </>
  ),
  "lego-disciplined-innovation": (
    <>
      <rect x="24" y="26" width="28" height="18" rx="4" fill="#c4473a" />
      <rect x="68" y="26" width="28" height="18" rx="4" fill="#c4473a" />
      <rect x="12" y="42" width="96" height="58" rx="5" fill="#c4473a" />
    </>
  ),
  "toyota-lean-production": (
    <>
      <path d="M24 58 L36 30 H84 L96 58" fill="#bfe3f7" />
      <path d="M10 60 Q10 54 20 54 H100 Q110 54 110 60 V90 H10 Z" fill="#c4473a" />
      <path d="M46 78 H74" />
      <path d="M18 90 H36 V104 H18 Z M84 90 H102 V104 H84 Z" fill="#444" />
      <circle cx="26" cy="70" r="7" fill="#fbeed2" />
      <circle cx="94" cy="70" r="7" fill="#fbeed2" />
    </>
  ),
  "amazon-prime-fee": (
    <>
      <path d="M14 40 L30 18 H90 L106 40 Z" fill="#e2b984" />
      <rect x="14" y="40" width="92" height="66" rx="3" fill="#c99556" />
      <path d="M50 18 H70 V56 H50 Z" fill="#8fb8cf" />
    </>
  ),
  "starbucks-third-place": (
    <>
      <path d="M30 30 H90 L82 110 H38 Z" fill="#f6f4ee" />
      <path d="M34 56 H86 L83 90 H37 Z" fill="#2f8a62" />
      <rect x="24" y="18" width="72" height="14" rx="6" fill="#444" />
    </>
  ),
  "walmart-everyday-low-pricing": (
    <>
      <path d="M60 8 L100 40 V108 H20 V40 Z" fill="#e3b94f" />
      <circle cx="60" cy="32" r="7" fill={INK} />
      <path d="M40 66 H80 M40 80 H66" />
    </>
  ),
  "apple-product-line-focus": (
    <>
      <rect x="16" y="14" width="88" height="70" rx="14" fill="#5a9da1" />
      <rect x="27" y="24" width="66" height="48" rx="6" fill="#e9fbfc" />
      <path d="M44 84 H76 L84 104 H36 Z" fill="#e9fbfc" />
      <path d="M36 34 H56 M36 44 H48" />
    </>
  ),
  "trader-joes-limited-assortment": (
    <>
      <rect x="28" y="12" width="64" height="18" rx="4" fill="#c4473a" />
      <path d="M30 30 H90 Q98 36 98 46 V98 Q98 108 88 108 H32 Q22 108 22 98 V46 Q22 36 30 30 Z" fill="#c98a45" />
      <rect x="22" y="50" width="76" height="40" fill="#fbeed2" />
      <path d="M46 64 H74 M52 76 H68" />
    </>
  ),
  "aws-infrastructure-primitives": (
    <>
      <path d="M32 96 Q8 94 10 72 Q12 54 30 54 Q32 26 60 26 Q86 26 90 50 Q112 52 111 74 Q109 96 88 96 Z" fill="#dfe9ff" />
      <path d="M36 74 H84 M36 84 H84" />
    </>
  ),
  "intel-smartphone-margin-filter": (
    <>
      <rect x="32" y="8" width="56" height="104" rx="12" fill="#444" />
      <rect x="39" y="20" width="42" height="74" rx="3" fill="#8fb8cf" />
      <circle cx="60" cy="103" r="4" fill="#ededed" />
      <path d="M46 32 H60 M46 42 H70" />
    </>
  ),
  "android-open-platform-scale": (
    <>
      <path d="M60 32 Q36 6 28 22 Q26 34 60 34 Q94 34 92 22 Q84 6 60 32 Z" fill="#e3b94f" />
      <rect x="18" y="48" width="84" height="58" rx="3" fill="#6f9f5f" />
      <rect x="12" y="32" width="96" height="18" rx="3" fill="#8db87c" />
      <path d="M54 32 H66 V106 H54 Z" fill="#e3b94f" />
    </>
  ),
  "spotify-permission-bargain": (
    <>
      <circle cx="60" cy="60" r="50" fill="#2b2b2b" />
      <circle cx="60" cy="60" r="40" fill="none" stroke="#666" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="#666" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="24" fill="#d98a9f" />
      <circle cx="60" cy="73" r="3" fill={INK} />
    </>
  ),
  "arm-chip-design-licensing": (
    <>
      <path d="M44 34 V8 M76 34 V8" strokeWidth="9" />
      <path d="M44 32 V10 M76 32 V10" stroke="#ededed" strokeWidth="4" />
      <path d="M24 34 H96 V60 Q96 86 60 86 Q24 86 24 60 Z" fill="#6f9f5f" />
      <path d="M60 88 V100 Q60 112 78 110 H100" fill="none" stroke={INK} strokeWidth="9" />
      <path d="M60 88 V100 Q60 112 78 110 H100" fill="none" stroke="#6f9f5f" strokeWidth="4" />
    </>
  ),
  "nokia-platform-transition": (
    <>
      <path d="M76 20 V4 H86 V20" fill="#3b5190" />
      <rect x="32" y="16" width="56" height="98" rx="16" fill="#3b5190" />
      <rect x="40" y="28" width="40" height="32" rx="4" fill="#c6e59a" />
      <path d="M44 74 H50 M57 74 H63 M70 74 H76 M44 86 H50 M57 86 H63 M70 86 H76 M44 98 H50 M57 98 H63 M70 98 H76" stroke="#ededed" strokeWidth="5" />
      <path d="M47 38 H64 M47 47 H58" />
    </>
  ),
  "nike-direct-channel-risk": (
    <>
      <path d="M14 34 Q28 42 44 30 Q56 54 82 60 Q108 64 108 84 H14 Z" fill="#cf6f3a" />
      <rect x="10" y="84" width="102" height="14" rx="7" fill="#f6f4ee" />
      <path d="M56 46 L48 54 M66 53 L59 61" stroke="#fff" />
    </>
  ),
  "veblen-goods-i-am-rich": (
    <>
      <path d="M32 22 H88 L112 52 L60 108 L8 52 Z" fill="#9ccfd6" />
      <path d="M8 52 H112 M32 22 L42 52 L60 108 L78 52 L88 22" fill="none" strokeWidth="2" />
    </>
  ),
  "yahoo-microsoft-search-deal": (
    <>
      <path d="M76 76 L106 106" strokeWidth="17" />
      <path d="M78 78 L105 105" stroke="#9a7db8" strokeWidth="10" />
      <circle cx="50" cy="50" r="38" fill="#9a7db8" />
      <circle cx="50" cy="50" r="28" fill="#eaf6ff" />
    </>
  ),
  "duty-free-shannon-airport": (
    <>
      <path d="M42 40 V26 Q42 10 60 10 Q78 10 78 26 V40" fill="none" strokeWidth="4" />
      <path d="M22 38 H98 L106 110 H14 Z" fill="#d98a9f" />
      <path d="M40 52 H80" />
    </>
  ),
  "tsmc-pure-play-foundry": (
    <>
      <circle cx="60" cy="60" r="49" fill="#a397c4" />
      <path d="M36 18 V102 M60 11 V109 M84 18 V102 M18 36 H102 M11 60 H109 M18 84 H102" strokeWidth="1.5" opacity="0.55" />
    </>
  ),
  "bloomberg-terminal-network-lock-in": (
    <>
      <rect x="14" y="12" width="92" height="66" rx="6" fill="#444" />
      <rect x="22" y="20" width="76" height="50" rx="2" fill="#1b1b1b" />
      <path d="M28 62 L42 56 L54 61 L70 52 L92 56" fill="none" stroke="#d8923a" />
      <path d="M54 78 H66 V90 H54 Z" fill="#444" />
      <rect x="12" y="90" width="96" height="18" rx="4" fill="#d8923a" />
    </>
  ),
  "nvidia-cuda-switching-costs": (
    <>
      <path d="M36 12 V108 M52 12 V108 M68 12 V108 M84 12 V108 M12 36 H108 M12 52 H108 M12 68 H108 M12 84 H108" strokeWidth="6" stroke="#d9d9d9" />
      <rect x="22" y="22" width="76" height="76" rx="6" fill="#4f9d5b" />
      <rect x="32" y="32" width="56" height="56" rx="3" fill="#6f9f5f" />
      <path d="M42 46 V42 H46" fill="none" />
    </>
  ),
};

export function StoryObject({
  slug,
  small = false,
  className,
}: {
  slug?: string;
  /** Thumbnail size: heavier lines, so they still show. */
  small?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="-4 -4 128 128" className={cn("block overflow-visible", className)} aria-hidden focusable="false">
      <g {...LINE} strokeWidth={small ? 2.25 : 0.9}>
        {OBJECTS[slug ?? ""] ?? BOOK}
      </g>
    </svg>
  );
}
