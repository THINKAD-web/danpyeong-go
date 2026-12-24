/** 방탈출 전편 검증 — 편마다 200판을 만들어 풀 수 있는지 확인한다 */
import { existsSync } from "node:fs";
import { emoji3dSrc } from "../src/lib/emoji3d";
import { applyRule, buildRun, LOCK_SHAPES } from "../src/lib/escape/engine";
import { ESCAPE_GAMES, isOpen } from "../src/lib/escape/games";
import { poolsFor } from "../src/lib/escape/pools";

const errors: string[] = [];
const need = (ok: boolean, msg: string) => { if (!ok) errors.push(msg); };
const uniq = (l: string[]) => new Set(l).size === l.length;

need(uniq(ESCAPE_GAMES.map((g) => g.id)), "id 중복");
for (const g of ESCAPE_GAMES) {
  need(/^[a-z0-9-]+$/.test(g.id), `${g.id}: id 형식`);
  need(!g.openAt || /^\d{4}-\d{2}-\d{2}$/.test(g.openAt), `${g.id}: openAt 형식`);
  need(uniq(g.rooms.map((r) => r.emoji)), `${g.id}: 방 이모지가 겹치면 단서를 구분할 수 없음`);
  for (const r of g.rooms) {
    if (r.kind === "order") for (const s of r.sets) need(s.items.length >= 4 && uniq(s.items) && !!s.prompt, `${g.id}/${r.title}: 순서 항목`);
    if (r.kind === "match") need(r.pairs.length >= 5 && uniq(r.pairs.map((p) => p[0])) && uniq(r.pairs.map((p) => p[1])), `${g.id}/${r.title}: 짝`);
    if (r.kind === "word") need([...r.word].length >= 3 && [...r.word].length <= 5 && ![...r.riddle.replace(/\s/g, "")].join("").includes(r.word), `${g.id}/${r.title}: 낱말`);
  }
  const pools = poolsFor(g);
  const seen = new Set<string>();
  for (let seed = 1; seed <= 200; seed++) {
    const run = buildRun(g, pools, seed * 7919);
    seen.add(JSON.stringify(run));
    need(JSON.stringify(run) === JSON.stringify(buildRun(g, pools, seed * 7919)), `${g.id}: 같은 seed 다른 판`);
    need(/^\d{4}$/.test(run.finalCode), `${g.id}: 마지막 비밀번호 ${run.finalCode}`);
    need(run.finalCode === applyRule(g.final.rule, run.finalOrder.map((i) => run.rooms[i].clue)), `${g.id}: 규칙`);
    const stems: string[] = [];
    for (const r of run.rooms) {
      if ("questions" in r) for (const q of r.questions) {
        stems.push(q.stem);
        need(q.choices.filter((c) => c === q.answer).length === 1 && uniq(q.choices), `${g.id}: 보기 ${q.stem}`);
      }
      if (r.kind === "lock") need(/^\d{4}$/.test(r.code) && r.order.every((o, i) => String(r.digits[o]) === r.code[i]), `${g.id}: 자물쇠`);
      if (r.kind === "word") need([...r.tiles].sort().join() === [...r.letters].sort().join() && r.tiles.join() !== r.letters.join(), `${g.id}: 글자`);
      if (r.kind === "order") need([...r.items].sort().join() === [...r.solution].sort().join() && r.items.join() !== r.solution.join(), `${g.id}: 순서`);
      if (r.kind === "match") need(r.pairs.length === 5 && r.pairs.every((p) => r.right.includes(p[1])), `${g.id}: 짝 섞기`);
    }
    need(uniq(stems), `${g.id}: 한 판에 같은 문제`);
  }
  need(seen.size === 200, `${g.id}: 판이 겹침`);
}
// 화면에서 쓰는 그림이 모두 있는지 (없으면 npm 의 @lobehub/fluent-emoji-3d 에서 복사)
const UI = ["🔒", "🔓", "🚪", "🧱", "👣", "💡", "⏱️", "⭐", "🎉", "🏆", "🗝️"];
for (const e of new Set([...UI, ...LOCK_SHAPES, ...ESCAPE_GAMES.flatMap((g) => [g.emoji, g.guide.emoji, ...g.rooms.flatMap((r) => [r.emoji, ...r.props])])]))
  need(existsSync(`public${emoji3dSrc(e)}`), `그림 없음: ${e} ${emoji3dSrc(e)}`);
for (const grade of [3, 4, 5, 6]) {
  const at = (d: string) => ESCAPE_GAMES.filter((g) => g.grade === grade && isOpen(g, Date.parse(d))).length;
  need(at("2026-12-25T00:00:00+09:00") >= 1, `${grade}학년: 지금 열린 편 없음`);
}
const locked = { openAt: "2027-01-15" };
need(!isOpen(locked, Date.parse("2027-01-14T23:59:59+09:00")) && isOpen(locked, Date.parse("2027-01-15T00:00:00+09:00")), "공개 시각 경계");

if (errors.length) { console.error([...new Set(errors)].slice(0, 20).join("\n")); process.exit(1); }
console.log(`PASS 방탈출 ${ESCAPE_GAMES.length}편 × 200판`);
