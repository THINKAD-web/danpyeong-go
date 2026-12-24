/** 네이버 프로필 → 표준 형식 변환 검증 (네트워크 불필요). 실행: npm run verify:naver-userinfo */
import { toOidcUserInfo } from "../src/lib/naver-userinfo";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

const full = toOidcUserInfo({
  resultcode: "00",
  message: "success",
  response: { id: "abc123", email: "sample@example.com", name: "김하늘", nickname: "하늘", profile_image: "https://example.com/a.png" },
});
assert(full?.sub === "abc123" && full.name === "김하늘" && full.email === "sample@example.com", "표준 항목으로 변환");
assert(full?.email_verified === false, "이메일은 항상 미인증으로 전달");
const min = toOidcUserInfo({ resultcode: "00", response: { id: "x", nickname: "하늘", email: "" } });
assert(min?.name === "하늘" && min.email === undefined, "이름이 없으면 닉네임, 빈 이메일은 제외");
assert(toOidcUserInfo({ resultcode: "024", message: "Authentication failed" }) === null, "인증 실패 응답은 거절");
assert(toOidcUserInfo({ resultcode: "00", response: {} }) === null, "식별자가 없으면 거절");
assert(toOidcUserInfo(null) === null, "빈 응답은 거절");
