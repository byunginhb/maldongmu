"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "./LangProvider";

/* 픽셀 아이콘 3종 — 동일한 '채운 실루엣' 스타일로 통일 */
const HomeIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path
      d="M7 1h2v1H7zM6 2h4v1H6zM5 3h6v1H5zM4 4h8v1H4zM3 5h10v1H3zM2 6h12v1H2zM3 7h10v3H3zM3 10h4v4H3zM9 10h4v4H9z"
      fill={on ? "var(--coral)" : "var(--brown-soft)"}
    />
  </svg>
);
const SearchIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path
      d="M5 1h4v1H5zM4 2h6v1H4zM3 3h3v1H3zM8 3h3v1H8zM3 4h2v3H3zM9 4h2v3H9zM3 7h3v1H3zM8 7h3v1H8zM4 8h6v1H4zM5 9h4v1H5zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2z"
      fill={on ? "var(--coral)" : "var(--brown-soft)"}
    />
  </svg>
);
const MeetIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path
      d="M3 3h3v3H3zM2 7h5v5H2zM10 3h3v3H10zM9 7h5v5H9z"
      fill={on ? "var(--coral)" : "var(--brown-soft)"}
    />
  </svg>
);
/* 수첩(노트) — 이웃 수첩 */
const NotebookIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path d="M4 2h9v12H4z" fill={on ? "var(--coral)" : "var(--brown-soft)"} />
    <path d="M6 2h1v12H6zM8 5h3v1H8zM8 8h3v1H8zM8 11h3v1H8z" fill="var(--paper)" />
  </svg>
);
/* 설문 클립보드 — 인터뷰 */
const InterviewIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path
      d="M6 1h4v1H6zM3 2h10v1H3zM3 2h1v13H3zM12 2h1v13H12zM3 14h10v1H3zM5 5h6v1H5zM5 8h6v1H5zM5 11h4v1H5z"
      fill={on ? "var(--coral)" : "var(--brown-soft)"}
    />
  </svg>
);

const DrawIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
    <path d="M2 2h12v12H2z" fill={on ? "var(--coral)" : "var(--brown-soft)"} />
    <path d="M4 4h2v2H4zM10 4h2v2h-2zM7 7h2v2H7zM4 10h2v2H4zM10 10h2v2h-2z" fill="var(--paper)" />
  </svg>
);

const TABS = [
  { href: "/", label: "홈", Icon: HomeIcon },
  { href: "/search", label: "검색", Icon: SearchIcon },
  { href: "/meet", label: "만남", Icon: MeetIcon },
  { href: "/draw", label: "뽑기", Icon: DrawIcon },
  { href: "/interview", label: "인터뷰", Icon: InterviewIcon },
  { href: "/me", label: "이웃 수첩", Icon: NotebookIcon },
];

export default function TabBar() {
  const { t } = useT();
  const pathname = usePathname();
  if (pathname.startsWith("/new-year/") || pathname.startsWith("/chat/") || pathname.startsWith("/admin")) return null;
  return (
    <nav className="tabbar">
      {TABS.map(({ href, label, Icon }) => {
        const on = pathname === href || (href !== "/draw" && pathname.startsWith(href + "/"));
        return (
          <Link key={href} href={href} className={on ? "on" : ""} data-testid={href === "/draw" ? "company-nav-draw" : undefined} aria-current={on ? "page" : undefined}>
            <Icon on={on} />
            <span>{t(label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
