import Link from "next/link";
import { publicPageMetadata } from "../../lib/seo";

export const metadata = publicPageMetadata(
  "/about",
  "서비스 소개 — AI 친구·가상 연애·셋이서 수다",
  "말동무는 한국인 AI 이웃을 골라 대화하는 서비스예요. 어떤 대화를 할 수 있는지, 로그인 없이 어떻게 시작하는지, AI 이웃은 어떻게 만들어졌는지 알아보세요.",
);

const box: React.CSSProperties = {
  background: "var(--paper)",
  border: "1px solid var(--line)",
  borderRadius: 16,
  padding: "18px 20px",
  marginTop: 10,
};

const link: React.CSSProperties = { color: "var(--coral-deep)", fontWeight: 600 };

export default function AboutPage() {
  return (
    <main className="page" lang="ko">
      <h1 className="dot-title">말동무 이야기</h1>
      <p className="meta" style={{ margin: "0 0 24px" }}>오늘은 누구랑 얘기할까요?</p>

      <section>
        <h2 className="dot-title">말동무는 어떤 서비스인가요?</h2>
        <div style={box}>
          <p style={{ margin: 0 }}>
            말동무는 100만 명의 한국인 AI 페르소나를 검색하고 대화하는 서비스예요.
            제주 해녀나 여든의 시인처럼 지역·세대·직업이 다른 가상의 이웃을 골라 일상 수다를 나눌 수 있어요.
          </p>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2 className="dot-title">가입 없이 AI 친구와 대화할 수 있나요?</h2>
        <div style={box}>
          <p style={{ margin: 0 }}>
            네. 웹에서 이웃을 골라 게스트로 대화를 시작할 수 있어요. 게스트 대화 한도에 도달하면 로그인 안내가 표시돼요.
            첫 문장이 떠오르지 않으면 <Link href="/ai-chat-guide" style={link}>AI 대화 예시</Link>를 골라 써보세요.
          </p>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2 className="dot-title">이런 걸 할 수 있어요</h2>
        <div style={box}>
          <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.9 }}>
            <li><b>AI 친구와 일상 수다</b> — 심심할 때, 외로울 때 부담 없이 말을 걸어보세요. <Link href="/search" style={link}>이웃 찾기</Link>에서 지역·나이·직업으로 대화 상대를 고를 수 있어요.</li>
            <li><b>가상 연애</b> — 성별과 나이대만 고르면 소개팅이 시작돼요. 말 한마디에 호감도가 움직이는 <Link href="/dating" style={link}>AI 연애 시뮬레이션</Link>이에요.</li>
            <li><b>셋이서 수다</b> — 홈의 오늘의 친구 둘과 나까지, 셋이 함께 이야기해요.</li>
            <li><Link href="/#take-a-break" style={link}>마음 우체통과 스무고개</Link> — 오늘 마음에 어울리는 편지를 읽거나 말동무와 번갈아 스무고개 문제를 내보세요.</li>
            <li><b>욕쟁이 할매</b> — 지역마다 사투리가 다른 <Link href="/grannies" style={link}>우리 동네 할매</Link>와 한바탕 수다.</li>
            <li><b>만나보고 싶던 사람들</b> — 판사, 소방관, 해녀처럼 <Link href="/meet" style={link}>평소엔 만나기 어려운 직업</Link>의 이웃.</li>
          </ul>
          <p className="meta" style={{ margin: "12px 0 0" }}>
            안드로이드 앱도 있어요 → <a href="https://play.google.com/store/apps/details?id=app.maldongmu.twa" target="_blank" rel="noopener noreferrer" style={link}>Google Play에서 말동무 받기</a>
          </p>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2 className="dot-title">100만 명은 어떻게 만들어졌나요</h2>
        <div style={box}>
          <p style={{ marginTop: 0 }}>
            말동무의 AI 이웃은 NVIDIA가 공개한{" "}
            <a
              href="https://huggingface.co/datasets/nvidia/Nemotron-Personas-Korea"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--coral-deep)", fontWeight: 600 }}
            >
              Nemotron-Personas-Korea
            </a>
            {" "}데이터셋을 기반으로 만들어졌어요.
          </p>
          <p>
            이 데이터셋은 대한민국의 실제 인구통계학적·지리적·성격 특성 분포를 반영해
            합성되었습니다. 이름, 성별, 나이, 혼인 상태, 교육 수준, 직업, 거주 지역 등의
            속성이 아래 기관의 실제 통계 자료 분포를 근거로 만들어졌어요.
          </p>
          <ul style={{ margin: "0 0 12px", paddingLeft: 20, lineHeight: 2 }}>
            <li>
              <a href="https://kosis.kr/index/index.do" target="_blank" rel="noopener noreferrer">대한민국 국가데이터처 국가통계포털(KOSIS)</a>
            </li>
            <li>
              <a href="https://scourt.go.kr/" target="_blank" rel="noopener noreferrer">대법원</a>
            </li>
            <li>
              <a href="https://www.nhis.or.kr/" target="_blank" rel="noopener noreferrer">국민건강보험공단</a>
            </li>
            <li>
              <a href="https://www.krei.re.kr/" target="_blank" rel="noopener noreferrer">농촌경제연구원</a>
            </li>
            <li>
              <a href="https://www.navercloudcorp.com/" target="_blank" rel="noopener noreferrer">NAVER Cloud</a>
            </li>
          </ul>
          <p className="meta" style={{ margin: 0 }}>
            데이터셋 라이선스: CC BY 4.0 · 말동무는 해당 데이터셋을 검색·대화 서비스 형태로 제공합니다.
          </p>
        </div>
      </section>

      <section style={{ marginTop: 28 }}>
        <h2 className="dot-title">AI 이웃은 실제 사람인가요?</h2>
        <div style={box}>
          <p style={{ margin: 0 }}>
            말동무의 이웃은 <b>가상의 AI 페르소나</b>예요. 프로필 사진과 채팅 답변도 AI가 생성해요.
            인물의 이름이 실제 누군가와 같더라도 우연의 일치이며, 답변에는 사실과 다른 내용이 있을 수 있어요.
          </p>
        </div>
      </section>

      <section style={{ marginTop: 28, marginBottom: 8 }}>
        <h2 className="dot-title">문의</h2>
        <div style={box}>
          <p style={{ margin: 0 }}>
            서비스에 대한 의견이나 문의는 <a href="mailto:byunginhb@gmail.com" style={{ color: "var(--coral-deep)", fontWeight: 600 }}>byunginhb@gmail.com</a> 으로 보내주세요.
          </p>
        </div>
      </section>

      <div style={{ marginTop: 28 }}>
        <Link href="/" className="btn-ghost">← 홈으로</Link>
      </div>
    </main>
  );
}
