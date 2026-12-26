import type { NextRequest } from "next/server";
import { z } from "zod";
import { ESCAPE_GAMES, isOpen } from "@/lib/escape/games";
import { isPreview, publicEventApi } from "@/lib/event/api";
import { issueCode } from "@/lib/event/store";

const Body = z.object({ gameId: z.string() });

// POST /api/event/code — 방탈출에 성공하면 응모 코드를 준다. 여는 이벤트가 없으면 204.
// 아이에게서는 아무 정보도 받지 않는다. 탈출 여부는 브라우저가 알려 주는 것이라 순위·성적 시상에는 쓸 수 없다.
export function POST(req: NextRequest) {
  return publicEventApi(req, { name: "code", perMinute: 60, body: Body }, async ({ gameId }) => {
    const game = ESCAPE_GAMES.find((g) => g.id === gameId);
    if (isPreview() || !game || !isOpen(game)) return null;
    return issueCode(game.id);
  });
}
