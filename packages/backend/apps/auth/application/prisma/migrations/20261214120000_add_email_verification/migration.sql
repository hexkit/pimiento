-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailVerified" BOOLEAN NOT NULL DEFAULT false;

-- Backfill: a user with a provider identity and no password signed up with a
-- verified email claim. A password user may have had an identity linked later,
-- which never proved the stored email, so it stays unverified.
UPDATE "User" SET "emailVerified" = true
WHERE EXISTS (
    SELECT 1 FROM "OAuthIdentity" WHERE "OAuthIdentity"."userId" = "User"."id"
)
AND NOT EXISTS (
    SELECT 1 FROM "PasswordCredential" WHERE "PasswordCredential"."userId" = "User"."id"
);

-- CreateTable
CREATE TABLE "EmailVerificationToken" (
    "userId" UUID NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "EmailVerificationToken_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "EmailVerificationToken_tokenHash_key" ON "EmailVerificationToken"("tokenHash");

-- AddForeignKey
ALTER TABLE "EmailVerificationToken" ADD CONSTRAINT "EmailVerificationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
