# 🏡 우리 가족 보드 (PWA)

`우리 가족 버킷리스트`와 `우리 가족 할 일`을 한 앱으로 묶은, 스마트폰 홈 화면에 설치해 쓰는 웹앱입니다.
빌드 도구 없이 정적 파일만으로 동작합니다.

```
index.html          두 보드 + 저장 어댑터 (이 파일 하나에 모든 화면이 들어 있습니다)
manifest.json       앱 이름·색·아이콘 (display: standalone)
sw.js               앱 껍데기 캐시 + 오프라인 폴백 (Firebase 요청은 그대로 통과)
icons/icon-192.png  홈 화면 아이콘
icons/icon-512.png  홈 화면 아이콘 (maskable 겸용)
icons/icon-180.png  아이폰 홈 화면 아이콘
```

## 쓰는 법

1. 휴대폰 브라우저로 이 폴더를 연다 (HTTPS 또는 `http://localhost`).
2. 브라우저 메뉴에서 **홈 화면에 추가** → 앱처럼 전체 화면으로 열립니다.
3. 위쪽 탭에서 `✨ 버킷리스트` / `✅ 할 일` 을 오갑니다. 마지막으로 보던 보드는 기억합니다.

한 번 열어 두면 인터넷이 끊겨도 앱이 열리고, 그동안 적은 내용은 기기에 저장됩니다.

## 지금 저장되는 곳

**Firebase Realtime Database** 에 저장되고, 같은 방 이름을 쓰는 기기끼리 실시간으로 맞춰집니다.
상단 바의 점 옆 글자가 "가족과 동기화" 면 정상입니다. (인터넷이 끊기면 "오프라인" — 그동안 적은 내용은 기기에 쌓아 두었다가 다시 연결될 때 보냅니다.)

- 버킷리스트 → `/rooms/<familyRoomId>/bucket/<id>`
- 할 일 → `/rooms/<familyRoomId>/todo/<id>`
- 최초 1회 시드 표시 → `/rooms/<familyRoomId>/meta/fb_seeded`, `/meta/ft_seeded`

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
python3 projects/family-pwa-build/build.py        # index.html (두 원본 앱을 합쳐 스코프)
python3 projects/family-pwa-build/checks/data_check.py   # 문법 + 데이터 계층
LD_LIBRARY_PATH=/workspace/tmp/libs/usr/lib/x86_64-linux-gnu \
  python3 projects/family-pwa-build/checks/ui_check.py    # 브라우저 클릭 검사 + PWA
```

## 참고

- 글꼴은 `Jua` · `Gaegu` · `Pretendard` 를 이름으로만 지정합니다(원본 앱과 같습니다).
  기기에 없으면 시스템 글꼴로 보입니다. 파일로 넣지 않아 앱이 가볍고 오프라인에서도 그대로입니다.
- `index.html` 은 파일 하나에 CSS·JS 가 모두 들어 있어, 서버 없이도 열 수 있습니다
  (서비스 워커와 홈 화면 설치는 HTTPS/localhost 에서만 동작).
