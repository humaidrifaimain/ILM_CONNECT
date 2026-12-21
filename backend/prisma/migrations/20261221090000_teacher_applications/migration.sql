-- CreateTable
CREATE TABLE "teacher_applications" (
    "id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "city" TEXT,
    "qualification" TEXT NOT NULL,
    "institution" TEXT,
    "experience" TEXT NOT NULL,
    "specializations" JSONB NOT NULL,
    "availability" TEXT NOT NULL,
    "about" TEXT,
    "cv_file_name" TEXT NOT NULL,
    "cv_mime_type" TEXT NOT NULL,
    "cv_size" INTEGER NOT NULL,
    "cv_data" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "teacher_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "teacher_applications_created_at_idx" ON "teacher_applications"("created_at");

-- CreateIndex
CREATE INDEX "teacher_applications_email_idx" ON "teacher_applications"("email");
