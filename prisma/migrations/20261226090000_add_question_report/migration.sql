-- 공개 문제 오류 신고 (추가만 함)
CREATE TABLE "QuestionReport" (
    "itemId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "firstAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "doneAt" TIMESTAMP(3),

    CONSTRAINT "QuestionReport_pkey" PRIMARY KEY ("itemId","reason")
);

-- CreateIndex
CREATE INDEX "QuestionReport_doneAt_idx" ON "QuestionReport"("doneAt");
