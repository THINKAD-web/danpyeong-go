-- CreateTable (Neon SQL 창에서 먼저 실행했어도 migrate deploy 가 실패하지 않게 IF NOT EXISTS)
CREATE TABLE IF NOT EXISTS "EscapeDailyStat" (
    "day" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "starts" INTEGER NOT NULL DEFAULT 0,
    "clears" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "EscapeDailyStat_pkey" PRIMARY KEY ("day","gameId")
);
