-- AlterTable
ALTER TABLE "User" ADD COLUMN "credentialVersion" INTEGER NOT NULL DEFAULT 0;

-- CreateFunction
CREATE FUNCTION increment_credential_version() RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE "User" SET "credentialVersion" = "credentialVersion" + 1 WHERE "id" = OLD."userId";

        RETURN OLD;
    END IF;

    UPDATE "User" SET "credentialVersion" = "credentialVersion" + 1 WHERE "id" = NEW."userId";

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- CreateTrigger
CREATE TRIGGER "PasswordCredential_increment_credential_version"
AFTER INSERT OR DELETE OR UPDATE OF "passwordHash" ON "PasswordCredential"
FOR EACH ROW EXECUTE FUNCTION increment_credential_version();
