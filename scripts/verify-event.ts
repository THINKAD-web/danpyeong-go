/** 이벤트 응모 규칙 검증 (DB 접촉 없음): npm run verify:event */
import { randomInt } from "crypto";
import { existsSync } from "fs";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { addDays, CODE_CHARS, dayLabel, EventInput, formatCode, makeCode, maskPhone, normalizeCode, normalizePhone, pickWinners, stageOf } from "../src/lib/event/rules";

let failed = 0;
function same(name: string, got: unknown, want: unknown) {
  if (JSON.stringify(got) === JSON.stringify(want)) return console.log(`PASS ${name}`);
  failed++;
  console.error(`FAIL ${name}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
}
const code = makeCode((n) => randomInt(n));
same("코드 왕복", normalizeCode(` ${formatCode(code).toLowerCase()} `), code);
same("헷갈리는 글자 없음", /[01OIL]/.test(CODE_CHARS), false);
same("짧은 코드 거절", normalizeCode("ABC-234"), null);
same("없는 글자 거절", normalizeCode("ABCD-2340"), null);
same("전화번호", ["010-1234-5678", "+82 10-1234-5678", "01012345678", "02-515-2772", "010-123-4567", "abc"].map(normalizePhone), ["01012345678", "01012345678", "01012345678", null, null, null]);
same("전화번호 가림", maskPhone("01012345678"), "010-****-5678");
same("날짜 더하기", addDays("2026-12-31", 1), "2027-01-01");
same("날짜 표시", dayLabel("2027-03-02"), "3월 2일(화)");

const ok = { title: "t", summary: "s", notes: "", prizes: [{ name: "a", item: "b", count: 1 }], startDay: "2027-03-01", endDay: "2027-03-20", announceDay: "2027-03-23", deleteDay: "2027-04-20" };
const valid = (o: object) => EventInput.safeParse({ ...ok, ...o }).success;
same("정상 입력", valid({}), true);
same("마감 < 시작", valid({ endDay: "2027-02-01" }), false);
same("마감 당일 발표", valid({ announceDay: "2027-03-20" }), false);
same("삭제일 < 발표일", valid({ deleteDay: "2027-03-22" }), false);
same("90일 보관", valid({ deleteDay: addDays(ok.endDay, 90) }), true);
same("91일 보관", valid({ deleteDay: addDays(ok.endDay, 91) }), false);
same("없는 날짜", valid({ startDay: "2027-02-30" }), false);
same("경품 0명", valid({ prizes: [{ name: "a", item: "b", count: 0 }] }), false);

const base = { status: "OPEN", startDay: "2027-03-01", endDay: "2027-03-20", drawnAt: null, announcedAt: null, purgedAt: null };
same("단계", ["2027-02-28", "2027-03-01", "2027-03-20", "2027-03-21"].map((d) => stageOf(base, d)), ["upcoming", "active", "active", "ended"]);
same("멈춘 채 마감돼도 추첨 가능", stageOf({ ...base, status: "PAUSED" }, "2027-03-21"), "ended");

const ids = Array.from({ length: 10 }, (_, i) => `e${i}`);
const w = pickWinners(ids, [2, 3], (n) => randomInt(n));
same("상별 인원", [0, 1].map((p) => w.filter((x) => x.prize === p).length), [2, 3]);
same("중복 당첨 없음", new Set(w.map((x) => x.id)).size, 5);
same("응모자가 모자라면 앞의 상부터", pickWinners(["a", "b", "c"], [2, 3], () => 0).map((x) => x.prize), [0, 0, 1]);
const hits = new Map(ids.map((id) => [id, 0]));
for (let i = 0; i < 20_000; i++) for (const x of pickWinners(ids, [1, 1], (n) => randomInt(n))) hits.set(x.id, hits.get(x.id)! + 1);
same("누구나 같은 확률 (4000±300)", [...hits.values()].every((h) => Math.abs(h - 4000) < 300), true);
same("그림 파일", ["🎁", "🎫", "📱", "🚪"].filter((e) => !existsSync(`public${emoji3dSrc(e)}`)), []);
if (failed) process.exit(1);
