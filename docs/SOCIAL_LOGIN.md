# 네이버·카카오 로그인 켜기

로그인은 Clerk 가 처리한다. 아래 연결을 Clerk 에 추가하면 `/sign-in`, `/sign-up` 에 버튼이 저절로 나타난다(코드 수정·배포 불필요).
비밀 키는 Clerk 대시보드에만 넣고 저장소·채팅에 남기지 않는다.

## 공통
Clerk Dashboard → SSO connections → Add connection → For all users → **Custom provider**.
Key 는 화면 색상과 연결되므로 반드시 `kakao`, `naver` 로 적는다. Clerk 가 보여 주는 Redirect URI 를 각 개발자센터의 콜백 주소로 등록한다.

| 항목 | 카카오 | 네이버 |
|---|---|---|
| Name | 카카오 | 네이버 |
| Key | `kakao` | `naver` |
| Discovery URL | `https://kauth.kakao.com/.well-known/openid-configuration` | (비움 — 직접 입력) |
| Authorization URL | 자동 | `https://nid.naver.com/oauth2.0/authorize` |
| Token URL | 자동 | `https://nid.naver.com/oauth2.0/token` |
| User info URL | 자동 | `https://danpyeonggo.kr/api/auth/naver/userinfo` |
| Client ID / Secret | REST API 키 / Client Secret | Client ID / Client Secret |

- 카카오: 카카오 로그인과 OpenID Connect 를 켜고, 닉네임·이메일 동의항목을 설정한다.
- 네이버: 응답이 `{ response: { id … } }` 형태라 표준과 달라서 `/api/auth/naver/userinfo` 가 변환한다. 이메일은 인증 여부를 알 수 없어 항상 `email_verified: false` 로 넘긴다.

## 확인할 것
- 새 계정 가입, 재로그인, 같은 이메일의 기존 계정이 있을 때, 이메일 제공을 거부했을 때
- 처음 들어온 교사에게 약관 동의 창이 뜨는지 (`ConsentGate`)
