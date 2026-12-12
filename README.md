# 🏡 우리 가족 보드 (PWA)

`우리 가족 버킷리스트`·`우리 가족 할 일`·`가족 영어 회화`를 한 앱으로 묶은,
스마트폰 홈 화면에 설치해 쓰는 웹앱입니다. 빌드 도구 없이 정적 파일만으로 동작합니다.

```
index.html          세 보드 + 저장 어댑터 (이 파일 하나에 모든 화면이 들어 있습니다)
manifest.json       앱 이름·색·아이콘 (display: standalone)
sw.js               앱 껍데기 캐시 + 오프라인 폴백 (Firebase 요청은 그대로 통과)
icons/icon-192.png  홈 화면 아이콘
icons/icon-512.png  홈 화면 아이콘 (maskable 겸용)
icons/icon-180.png  아이폰 홈 화면 아이콘
```

## 쓰는 법

1. 휴대폰 브라우저로 이 폴더를 연다 (HTTPS 또는 `http://localhost`).
2. 브라우저 메뉴에서 **홈 화면에 추가** → 앱처럼 전체 화면으로 열립니다.
3. 위쪽 탭에서 `✨ 버킷리스트` / `✅ 할 일` / `🗣️ 영어 회화` 를 오갑니다.
   마지막으로 보던 보드는 기억합니다.

한 번 열어 두면 인터넷이 끊겨도 앱이 열리고, 그동안 적은 내용은 기기에 저장됩니다.

## 🗣️ 영어 회화 탭

가족 넷(아빠·엄마·큰딸·막내딸)이 각자 하루 한 문장을 듣고 따라 말하며 익힙니다.

- **오늘의 회화** — 날짜(일~토)를 골라 그날 문장을 봅니다. 난이도 배지(초급 민트 · 중급 스카이 ·
  고급 코랄-퍼플), 영어 문장, 한국어 뜻, 핵심 문법·단어, 강세·연음(`‿`) 포인트.
  🔊 보통 속도(1.0x) / 🐢 천천히(0.75x)로 미리 듣고, 🎤 말하기 연습으로 따라 말합니다.
- **말하기 채점** — 브라우저 음성인식(`SpeechRecognition`, en-US)이 들은 문장을 대소문자·문장부호·
  축약형(`I'm`=`I am`, `don't`=`do not`)을 맞춰 정규화한 뒤 단어+글자 기준 일치율(%)을 냅니다.
  95% 이상이면 성공 1회, 하루 **5회**를 채우면 그날 미션 통과로 점수가 쌓입니다(중복 적립 없음).
- **주간 연속 콤보** — 한 주(일~토)에 그날까지 이어진 연속 통과 일수가 2일째부터 **2콤보**,
  하루 더 이어갈 때마다 ×3 … ×7 — 7일 연속이면 **7콤보**로 그날 기본점수에 콤보를 곱합니다.
  중간에 하루라도 빠지면 연속이 끊겨 다음 통과일은 다시 1배(콤보 없음)이고, **매주 일요일에 새로 시작**합니다.
  오늘의 미션 아래에 `🔥 3콤보 예정 · 60점`(통과 전) / `🔥 3콤보 달성 · +60점`(통과 후) 배지로,
  주간 날짜 칸에는 통과한 날의 콤보(`🔥3`)가 보입니다.
- **가족 순위표** — 총점·이번 주 통과 일수·지금 이어지고 있는 연속 콤보(🔥 N콤보)·토요일 시험 통과 여부를
  점수 순으로(🥇🥈🥉).
- **📝 토요일 누적 시험** — 그 주 일~토 7문장을 순서대로, ① 한국어 뜻만 보고 영작(틀리면 어느
  단어가 다른지 힌트 → 다시 도전) ② 영작을 맞힌 문장을 95% 이상으로 한 번 말하기.
  7문장을 모두 끝내면 주 1회 +100점.

점수는 화면에도 그대로 적혀 있습니다.

| 무엇을 | 조건 | 점수 |
| --- | --- | --- |
| 매일 미션 | 95% 이상으로 5번 말하기 | 초급 15 · 중급 20 · 고급 30 |
| 주간 연속 콤보 | 한 주 일~토 연속 통과(2일째부터) | 하루 점수 × 2 ~ × 7 (매주 일요일 초기화) |
| 토요일 통합 시험 | 그 주 7문장 영작 + 말하기 모두 통과 | +100 (주 1회) |

총점은 저장된 점수가 아니라 주간 통과 기록에서 다시 계산합니다. 그래서 지난 날을 뒤늦게 통과해
연속 콤보가 바뀌어도 앞뒤 날짜의 점수와 총점이 함께 맞춰집니다. 콤보가 생기기 전에 쌓인 기록도
열면 자동으로 콤보 기준으로 다시 계산됩니다.

말하기 음성인식은 안드로이드 크롬에서 잘 됩니다. 지원하지 않는 브라우저(아이폰 사파리·일부 웹뷰 등)에서는
안내 문구를 띄웁니다(미리듣기와 영작 시험은 그대로 쓸 수 있습니다).

### 레슨 더하기

기본 레슨은 `2026-12-06`(일) ~ `2026-12-26`(토) 21일치가 앱에 들어 있습니다.
Firebase 에 날짜별 레슨을 올리면 내장 레슨과 합쳐지고, 같은 문장이면 Firebase 값이 이깁니다.

```jsonc
// /rooms/<familyRoomId>/english/lessons/2026-12-27
{ "en": "See you tomorrow.", "ko": "내일 봐요.", "level": "초급",
  "grammar": "See you ~ — 헤어질 때 인사",
  "words": [["see you", "또 봐요"]],
  "stress": "See you to**MOR**row.", "liaison": "see‿you → '씨유'" }

// 하루에 여러 문장을 넣고 싶으면
{ "sentences": [ { "en": "...", "ko": "...", "level": "중급" }, { "en": "...", "ko": "..." } ] }
```

## 지금 저장되는 곳

**Firebase Realtime Database** 에 저장되고, 같은 방 이름을 쓰는 기기끼리 실시간으로 맞춰집니다.
상단 바의 점 옆 글자가 "가족과 동기화" 면 정상입니다. (인터넷이 끊기면 "오프라인" — 그동안 적은 내용은 기기에 쌓아 두었다가 다시 연결될 때 보냅니다.)

- 버킷리스트 → `/rooms/<familyRoomId>/bucket/<id>`
- 할 일 → `/rooms/<familyRoomId>/todo/<id>`
- 영어 진행도·점수 → `/rooms/<familyRoomId>/english/progress/<dad|mom|older|younger>`
- 영어 외부 레슨 → `/rooms/<familyRoomId>/english/lessons/<YYYY-MM-DD>`
- 최초 1회 시드 표시 → `/rooms/<familyRoomId>/meta/fb_seeded`, `/meta/ft_seeded`

영어 진행도는 기기에도 한 벌 더 남겨 둡니다(`localStorage` 의 `fen_progress_<learner>`).
Firebase 를 못 읽는 상황이면 이 값을 씁니다.

설정은 `index.html` 맨 위 `<script>` 의 `window.FAMILY_BOARD_CONFIG` 두 줄입니다.
이 배포본은 이미 채워져 있고, 값은 `../family-pwa-build/deploy-config.json` 에서 가져와 빌드할 때 넣습니다.
(빈 값으로 두면 예전처럼 이 기기에만 저장하는 모드로 동작합니다.)

REST(GET·PUT·PATCH·DELETE)로 저장하고 `EventSource`(SSE)로 실시간 구독합니다.
연결되면 상단 점 옆 글자가 "가족과 동기화" 로 바뀌고, 다른 기기에서 고친 내용이 바로 들어옵니다.
잠깐 끊기면 그동안의 변경을 기기에 쌓아 두었다가 다시 연결될 때 보냅니다("오프라인").

Firebase 콘솔 → Realtime Database → 규칙에 아래처럼 넣으면 동작합니다.

```json
{
  "rules": {
    "rooms": {
      "$room": { ".read": true, ".write": true }
    }
  }
}
```

> 위 규칙은 방 이름을 아는 사람이면 누구나 읽고 쓸 수 있습니다.
> 이 저장소가 공개(public)이고 `index.html` 안에 방 이름이 들어 있으므로,
> 저장소를 찾은 사람은 가족 보드를 읽고 고칠 수 있습니다.
> 가족끼리만 쓰려면 Firebase 인증(익명 로그인 등)을 붙여 규칙을 좁히는 것을 권합니다.

## 배포

- GitHub Pages: https://iwbaggd.github.io/family-board/
- 저장소: https://github.com/iwbaggd/family-board

휴대폰 브라우저로 위 주소를 열고 **홈 화면에 추가** 하면 앱처럼 쓸 수 있습니다.

## 다시 만들기 (개발용)

앱 폴더는 손으로 고치지 말고 `../family-pwa-build` 에서 다시 만듭니다.

```bash
python3 projects/family-pwa-build/make_icons.py   # 아이콘
python3 projects/family-pwa-build/build.py        # index.html (세 원본 앱을 합쳐 스코프)
python3 projects/family-pwa-build/checks/data_check.py   # 문법 + 데이터 계층 (영어 채점·점수 포함)
LD_LIBRARY_PATH=/workspace/tmp/libs/usr/lib/x86_64-linux-gnu \
  python3 projects/family-pwa-build/checks/ui_check.py    # 브라우저 클릭 검사 + PWA
LD_LIBRARY_PATH=/workspace/tmp/libs/usr/lib/x86_64-linux-gnu \
  python3 projects/family-pwa-build/checks/live_check.py  # 배포본 + 실제 Firebase
```

## 참고

- 글꼴은 `Jua` · `Gaegu` · `Pretendard` 를 이름으로만 지정합니다(원본 앱과 같습니다).
  기기에 없으면 시스템 글꼴로 보입니다. 파일로 넣지 않아 앱이 가볍고 오프라인에서도 그대로입니다.
- `index.html` 은 파일 하나에 CSS·JS 가 모두 들어 있어, 서버 없이도 열 수 있습니다
  (서비스 워커와 홈 화면 설치는 HTTPS/localhost 에서만 동작).
- 영어 탭은 Firebase 에 진행도를 쓰기 전에는 아무것도 올리지 않습니다(레슨·진행도 모두 읽기만).
