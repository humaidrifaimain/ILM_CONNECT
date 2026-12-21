-- CreateTable
CREATE TABLE "site_visits" (
    "id" TEXT NOT NULL,
    "session_id" TEXT NOT NULL,
    "visitor_id" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Unknown',
    "country_code" TEXT,
    "entry_path" TEXT NOT NULL,
    "current_path" TEXT NOT NULL,
    "referrer" TEXT,
    "device_type" TEXT NOT NULL DEFAULT 'desktop',
    "page_views" INTEGER NOT NULL DEFAULT 1,
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_visits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "site_visits_session_id_key" ON "site_visits"("session_id");

-- CreateIndex
CREATE INDEX "site_visits_started_at_idx" ON "site_visits"("started_at");

-- CreateIndex
CREATE INDEX "site_visits_last_seen_at_idx" ON "site_visits"("last_seen_at");

-- CreateIndex
CREATE INDEX "site_visits_country_code_idx" ON "site_visits"("country_code");

-- CreateIndex
CREATE INDEX "site_visits_visitor_id_idx" ON "site_visits"("visitor_id");
