# 방탈출 게임 운영

- 주소: `/escape` (목록), `/escape/{id}` (게임). 가입·개인정보 없음. 기록은 기기(localStorage)에만 저장하고, 서버에는 이용 횟수만 센다. 이벤트 응모는 `docs/EVENT.md`.
- 내용: `src/lib/escape/games.ts` 한 파일. 문제는 공개 문제(`practice-bank`)에서 짧은 것을 자동으로 골라 매번 바꾼다.

## 새 편 추가
1. `games.ts` 에 항목을 하나 추가한다. 방은 4개, 종류는 `lock`(숫자 자물쇠) · `word`(낱말 완성) · `doors`(정답 문) · `order`(순서) · `match`(짝 맞추기).
2. `openAt: "YYYY-MM-DD"` 를 적으면 목록에 커밍순으로 보이다가 그날 0시(최대 1시간 뒤)에 배포 없이 열린다.
3. `npm run verify:escape-rooms` 로 편마다 200판이 풀리는지 확인한다.
4. 그림은 이모지를 적으면 `public/images/emoji3d/` 의 3D 그림으로 바뀐다. 새 이모지를 쓰면 npm `@lobehub/fluent-emoji-3d`(MIT, Microsoft Fluent Emoji)의 `assets/` 에서 같은 이름의 webp 를 복사한다. 빠지면 3번 검증이 알려 준다.
5. 배경 그림(`scene`)은 `src/app/escape/Backdrop.tsx` 에서 고르거나 추가한다.
6. PR 의 프리뷰에서는 커밍순 편도 미리 해 볼 수 있다.

5·6학년은 공개 문제에 수학이 없으므로 `subject` 에 국어·영어만 쓴다.

## 공개 일정
| 공개일 | 편 |
|---|---|
| 첫 배포 | 한밤의 교실(3) · 박물관의 비밀(4) · 우주정거장 SOS(5) · 탐정 사무소(6) |
| 2027-01-15 | 멈춰 버린 놀이공원(3) · 해적섬의 보물 지도(4) · 잠수함 구조 작전(5) · 시간여행 연구소(6) |
| 이후 | 15일 또는 한 달 간격 |
