/** 계정 이어 주기 검증 — 실제 DB·Clerk 접촉 없음 */
import { relinkTeacher } from "../src/lib/relink-teacher";

type Row = { id: string; clerkId: string; email: string | null };
let failed = false;

async function check(
  name: string,
  rows: Row[],
  login: [string, string, boolean],
  alive: string[] | "error",
  expected: string,
  clerkIdsAfter: string[]
) {
  let result: string;
  try {
    result = await relinkTeacher(...login, {
      findByClerkId: async (c) => rows.find((r) => r.clerkId === c) ?? null,
      findByEmail: async (e) => rows.find((r) => r.email === e) ?? null,
      existsInClerk: async (c) => {
        if (alive === "error") throw new Error("clerk down");
        return alive.includes(c);
      },
      relink: async (id, old, next) => {
        const row = rows.find((r) => r.id === id && r.clerkId === old);
        if (row) row.clerkId = next;
      },
    });
  } catch {
    result = "throw";
  }
  const pass = result === expected && rows.map((r) => r.clerkId).join() === clerkIdsAfter.join();
  if (!pass) failed = true;
  console.log(pass ? "PASS" : "FAIL", name, pass ? "" : result);
}

const old = (): Row[] => [{ id: "u1", clerkId: "dev_1", email: "a@example.com" }];

async function main() {
  await check("환경 전환 후 기존 교사 연결", old(), ["live_1", "a@example.com", true], [], "relinked", ["live_1"]);
  await check("이미 아는 회원", old(), ["dev_1", "a@example.com", true], [], "known", ["dev_1"]);
  await check("처음 온 회원", old(), ["live_2", "b@example.com", true], [], "new", ["dev_1"]);
  await check("이메일 없는 회원", old(), ["live_3", "", false], [], "new", ["dev_1"]);
  await check("미인증 이메일은 연결 안 함", old(), ["live_4", "a@example.com", false], [], "email-taken", ["dev_1"]);
  await check("지금도 쓰는 계정은 못 가져감", old(), ["live_5", "a@example.com", true], ["dev_1"], "email-taken", ["dev_1"]);
  await check("Clerk 확인 실패 시 연결 안 함", old(), ["live_6", "a@example.com", true], "error", "throw", ["dev_1"]);
  if (failed) process.exit(1);
}
void main();
