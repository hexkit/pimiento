-- CreateTable
CREATE TABLE "StoreEntityRef" (
    "id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreEntityRefTombstone" (
    "id" UUID NOT NULL,
    "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StoreEntityRefTombstone_pkey" PRIMARY KEY ("id")
);
