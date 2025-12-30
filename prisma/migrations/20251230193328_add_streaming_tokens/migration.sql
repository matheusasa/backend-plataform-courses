-- CreateTable
CREATE TABLE "streaming_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "usedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "streaming_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "streaming_tokens_token_key" ON "streaming_tokens"("token");

-- CreateIndex
CREATE INDEX "streaming_tokens_token_idx" ON "streaming_tokens"("token");

-- CreateIndex
CREATE INDEX "streaming_tokens_userId_lessonId_idx" ON "streaming_tokens"("userId", "lessonId");
