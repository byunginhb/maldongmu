import type { Metadata, Viewport } from "next";
import "./globals.css";
import TabBar from "../components/TabBar";
import Footer from "../components/Footer";
import RegisterSW from "../components/RegisterSW";
import Analytics from "../components/Analytics";
import AppBanner from "../components/AppBanner";
import LimitNotice from "../components/LimitNotice";
import { LangProvider } from "../components/LangProvider";
import { pickLang } from "../lib/i18n";
import { headers } from "next/headers";
import { ORGANIZATION_ID, SITE_IMAGE, SITE_URL, WEBSITE_ID } from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "말동무 — AI 친구와 나누는 대화, 100만 명의 이웃",
    template: "%s | 말동무",
  },
  description:
    "심심할 때, 외로울 때 말 걸 수 있는 AI 친구. 제주의 해녀부터 여든의 시인까지 100만 명의 한국인 AI 페르소나와 일상 수다, 가상 연애, 셋이서 수다를 즐겨보세요. 회원가입 없이 바로 시작할 수 있어요.",
  keywords: [
    "말동무", "AI 대화", "AI 친구", "AI 말벗", "페르소나 챗",
    "한국인 페르소나", "AI 채팅", "대화 상대", "인터뷰 시뮬레이션",
  ],
  icons: { icon: "/logo.png", apple: "/logo.png" },
  openGraph: {
    title: "말동무 — 오늘은 누구랑 얘기할까요?",
    description: "AI 친구와 일상 수다부터 가상 연애까지. 100만 명의 이웃과 대화해보세요.",
    url: SITE_URL,
    siteName: "말동무",
    images: [SITE_IMAGE],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "말동무 — 오늘은 누구랑 얘기할까요?",
    description: "평소엔 만나기 어려운 100만 명의 이웃과 대화해보세요.",
    images: [SITE_IMAGE],
  },
};

// 검색엔진용 구조화 데이터: 사이트·운영 주체·안드로이드 앱
const JSON_LD = [
  { "@context": "https://schema.org", "@type": "WebSite", "@id": WEBSITE_ID, name: "말동무", alternateName: "maldongmu", url: SITE_URL, inLanguage: ["ko", "en", "ja"], publisher: { "@id": ORGANIZATION_ID } },
  { "@context": "https://schema.org", "@type": "Organization", "@id": ORGANIZATION_ID, name: "말동무", url: SITE_URL, logo: `${SITE_URL}/logo.png` },
  {
    "@context": "https://schema.org", "@type": "MobileApplication", name: "말동무", operatingSystem: "ANDROID", applicationCategory: "EntertainmentApplication",
    installUrl: "https://play.google.com/store/apps/details?id=app.maldongmu.twa", offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    publisher: { "@id": ORGANIZATION_ID },
  },
];

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FDF6EF",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 기기 언어(Accept-Language)로 화면 문구 언어를 정한다. 서버·클라이언트가 같은 값을 쓰므로 깜빡임 없음
  const lang = pickLang((await headers()).get("accept-language"));
  return (
    <html lang={lang}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <LangProvider lang={lang}>
        <AppBanner />
        {children}
        <Footer />
        <TabBar />
        <RegisterSW />
        <Analytics />
        <LimitNotice />
        </LangProvider>
      </body>
    </html>
  );
}
