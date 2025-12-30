-- AlterTable
ALTER TABLE "lessons" ALTER COLUMN "videoUrl" DROP NOT NULL,
ALTER COLUMN "duration" SET DEFAULT 0;
