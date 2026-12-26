import { getAdmin } from "@/lib/auth";
import { addDays } from "@/lib/event/rules";
import { kstDay } from "@/lib/kst";
import EventForm from "../EventForm";

export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  if (!(await getAdmin())) return null;
  const startDay = addDays(kstDay(), 7);
  const endDay = addDays(startDay, 20);
  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-3xl font-bold">새 이벤트</h1>
      <p className="mb-4 mt-1 text-sm text-ink/70">만들어도 바로 공개되지 않아요. 미리보기로 확인한 뒤 공개해 주세요. 아래 내용은 예시예요.</p>
      <EventForm
        initial={{
          title: "전국 교실 탈출 대작전",
          summary: "단평GO 방탈출에 성공하고 보호자와 함께 응모해 주세요. 점수와 상관없이 추첨으로 선물을 드려요!",
          notes: "",
          prizes: [{ name: "탈출상", item: "편의점 모바일 상품권 5천 원", count: 30 }],
          startDay,
          endDay,
          announceDay: addDays(endDay, 3),
          deleteDay: addDays(endDay, 30),
        }}
      />
    </main>
  );
}
