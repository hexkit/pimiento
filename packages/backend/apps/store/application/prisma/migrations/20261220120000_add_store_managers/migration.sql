-- CreateTable
CREATE TABLE "UserEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserEntityRefTombstone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreManager" (
    "store_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreManager_pkey" PRIMARY KEY ("store_id","user_id")
);

-- CreateIndex
CREATE INDEX "StoreManager_user_id_idx" ON "StoreManager"("user_id");

-- AddForeignKey
ALTER TABLE "StoreManager" ADD CONSTRAINT "StoreManager_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StoreManager" ADD CONSTRAINT "StoreManager_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "UserEntityRef"("id") ON DELETE CASCADE ON UPDATE CASCADE;
