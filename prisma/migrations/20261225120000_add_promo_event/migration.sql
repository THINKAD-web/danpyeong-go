-- CreateTable
CREATE TABLE "PromoEvent" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "prizes" JSONB NOT NULL,
    "startDay" TEXT NOT NULL,
    "endDay" TEXT NOT NULL,
    "announceDay" TEXT NOT NULL,
    "deleteDay" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "drawnAt" TIMESTAMP(3),
    "announcedAt" TIMESTAMP(3),
    "purgedAt" TIMESTAMP(3),
    "entryTotal" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromoEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventCode" (
    "code" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventCode_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "EventEntry" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prize" INTEGER,
    "sentAt" TIMESTAMP(3),
    "voidAt" TIMESTAMP(3),

    CONSTRAINT "EventEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PromoEvent_status_startDay_idx" ON "PromoEvent"("status", "startDay");

-- CreateIndex
CREATE INDEX "EventCode_eventId_idx" ON "EventCode"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "EventEntry_code_key" ON "EventEntry"("code");

-- CreateIndex
CREATE INDEX "EventEntry_eventId_prize_idx" ON "EventEntry"("eventId", "prize");

-- CreateIndex
CREATE UNIQUE INDEX "EventEntry_eventId_phone_key" ON "EventEntry"("eventId", "phone");

-- AddForeignKey
ALTER TABLE "EventCode" ADD CONSTRAINT "EventCode_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "PromoEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventEntry" ADD CONSTRAINT "EventEntry_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "PromoEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventEntry" ADD CONSTRAINT "EventEntry_code_fkey" FOREIGN KEY ("code") REFERENCES "EventCode"("code") ON DELETE CASCADE ON UPDATE CASCADE;

