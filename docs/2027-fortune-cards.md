# 말동무 2027 새해 운세 카드

## 채널별 홍보 문구

### 카카오톡 채널

> 새해에 서로에게 건네고 싶은 말, 한 장씩 골라볼까요?
>
> “숨이 한 번 다녀간 자리, 마음에도 여백이 생겨요.”
>
> 말동무에서 사주, 타로, 오방기, 스님과 차담 중 하나를 골라 2027년 이야기를 나눠 보세요. 친구에게는 고른 카드만 보여요. 나의 고민과 생년월일은 담기지 않아요.
>
> [내 새해 카드 만들기](https://www.maldongmu.app/new-year/cards?utm_source=kakao&utm_medium=channel&utm_campaign=fortune_2027)

[카카오톡 링크 미리보기 그림](https://www.maldongmu.app/new-year/art/cards-wide.jpg)

### 인스타그램 피드

[별 카드](https://www.maldongmu.app/new-year/art/tarot-0-0.jpg)와 [평온 카드](https://www.maldongmu.app/new-year/art/monk-3-0.jpg)를 순서대로 넘기는 두 장의 게시물로 구성합니다.

> 새해 첫날, 내게 필요한 건 작은 희망일까요, 잠깐의 여백일까요?
>
> 1. 별 — 다시 빛을 찾는 일은 작은 쉼에서 시작돼요.
> 2. 평온 — 숨이 한 번 다녀간 자리, 마음에도 여백이 생겨요.
>
> 프로필 링크에서 나만의 새해 한마디를 골라보세요. 말동무 AI 이웃과 나눈 이야기가 그림 한 장으로 남아요.
>
> #2027신년운세 #새해인사 #타로카드 #말동무

[프로필 링크](https://www.maldongmu.app/new-year/cards?utm_source=instagram&utm_medium=social&utm_campaign=fortune_2027)

### 네이버 블로그

**2027년 신년운세, 태어난 시간을 몰라도 볼 수 있을까?**

> 사주가 궁금한데 태어난 시간을 모른다면 말동무에서 양력 생년월일만 입력해 보세요. 모르는 시주는 비워두고 나머지 기둥으로 만세력을 보여줘요.
>
> 생일 없이도 시작할 수 있어요. 새해의 시작과 전환점, 결실이 궁금하다면 타로 세 장을 뽑아 보세요. 오방기 상담에서는 깃발의 색과 방향을 살피고, 차담에서는 AI 스님과 함께 새해에 내려놓고 싶은 마음을 돌아봐요.
>
> 풀이 아래 ‘내 운세 카드 만들기’를 누르면 나의 상징에 어울리는 한마디를 고를 수 있어요. 카카오톡으로 친구에게도 “넌 어떤 말이 마음에 남았어?” 하고 물어보세요.
>
> [네 가지 AI 상담 둘러보기](https://www.maldongmu.app/new-year?utm_source=naver&utm_medium=blog&utm_campaign=fortune_2027)

## 공개 범위와 측정

- 검색 대상은 /new-year, 네 상담실, /new-year/cards입니다. /new-year/card/ 아래 링크는 같은 상징과 문구를 고르면 누구나 받는 공용 페이지입니다. 검색 색인에서 제외하고 원본 대화와 연결하지 않습니다.
- 정사각형 JPG는 1080×1080, 링크 미리보기는 1200×630입니다. 이미지 자체를 전송하면 링크가 붙지 않습니다. 친구를 상담실로 초대할 때는 카드 링크를 공유합니다.
- 휴대폰에서는 운영체제 공유창에서 카카오톡을 선택합니다. 파일 공유가 안 되면 링크를 공유하고 공유창이 없으면 복사합니다. 카카오 SDK나 별도 카드 저장 서버를 사용하지 않습니다.
- scripts/chat-retention.sql에서 최근 14일간 카드 안내 클릭(guide), 만들기(open), 공유창 호출(share), 복사(copy), 저장 클릭(save), 공유 페이지 열람(view), 같은 상담실 이동(start)을 봅니다. 이벤트 접두사는 new_year_card_입니다. 공유창 호출에는 취소도 포함됩니다. 이미지 전달 수와 실제 카카오톡 수신 여부는 알 수 없습니다.
- 외부 홍보 유입은 visit의 utm_campaign=fortune_2027과 utm_source로 구분합니다. 세션당 첫 방문을 기록하므로 노출이나 고유 인원과 다릅니다.
- scripts/store/search_console.py로 공개 6개 URL의 색인과 14일·28일 노출, 클릭, CTR을 확인합니다. 노출이 충분해지면 같은 길이의 이전 기간과 비교하고 검색어별 평균 순위 변동도 확인합니다.

## 카드 관리

카드 번호는 이미 공유된 주소에 쓰이므로 기존 순서를 유지합니다. 원본 일러스트는 public/fortune에 있습니다. 이미지 생성은 웹 빌드 중에만 이루어집니다. Letter.ttf는 [나눔명조 Bold](https://github.com/google/fonts/tree/main/ofl/nanummyeongjo)의 글자 수를 줄이고 이름을 변경한 버전입니다. 라이선스는 app/new-year/art/OFL.txt에 있습니다. 문구에 새 글자를 추가할 때는 아래 명령으로 서브셋을 갱신하고 두 크기의 결과를 확인합니다. apps/web에서 fonttools가 있는 환경을 사용합니다.

```sh
tmpdir=$(mktemp -d)
curl -fsSL https://raw.githubusercontent.com/google/fonts/main/ofl/nanummyeongjo/NanumMyeongjo-Bold.ttf -o "$tmpdir/font.ttf"
cat lib/fortune-card.ts lib/consultation.ts lib/new-year.ts 'app/new-year/art/[file]/route.tsx' >"$tmpdir/letters"
pyftsubset "$tmpdir/font.ttf" --text-file="$tmpdir/letters" --output-file="$tmpdir/sub.ttf" --no-hinting
python3 - "$tmpdir/sub.ttf" <<'PY'
import sys
from fontTools.ttLib import TTFont
font = TTFont(sys.argv[1])
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = "Letter".encode(record.getEncoding())
font.save("app/new-year/art/Letter.ttf")
PY
```
