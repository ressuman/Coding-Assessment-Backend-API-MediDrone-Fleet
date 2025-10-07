-- CreateEnum
CREATE TYPE "DroneModel" AS ENUM ('Lightweight', 'Middleweight', 'Cruiserweight', 'Heavyweight');

-- CreateEnum
CREATE TYPE "DroneState" AS ENUM ('IDLE', 'LOADING', 'LOADED', 'DELIVERING', 'DELIVERED', 'RETURNING');

-- CreateTable
CREATE TABLE "drones" (
    "id" TEXT NOT NULL,
    "serialNumber" VARCHAR(100) NOT NULL,
    "model" "DroneModel" NOT NULL,
    "weightLimit" DECIMAL(5,1) NOT NULL,
    "batteryCapacity" INTEGER NOT NULL DEFAULT 100,
    "state" "DroneState" NOT NULL DEFAULT 'IDLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "drones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medications" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "weight" DECIMAL(7,2) NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "image" TEXT NOT NULL,
    "droneId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "medications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "drones_serialNumber_key" ON "drones"("serialNumber");

-- CreateIndex
CREATE INDEX "drones_state_batteryCapacity_idx" ON "drones"("state", "batteryCapacity");

-- CreateIndex
CREATE INDEX "drones_serialNumber_idx" ON "drones"("serialNumber");

-- CreateIndex
CREATE INDEX "drones_deletedAt_idx" ON "drones"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "medications_code_key" ON "medications"("code");

-- CreateIndex
CREATE INDEX "medications_code_idx" ON "medications"("code");

-- CreateIndex
CREATE INDEX "medications_droneId_idx" ON "medications"("droneId");

-- CreateIndex
CREATE INDEX "medications_deletedAt_idx" ON "medications"("deletedAt");

-- AddForeignKey
ALTER TABLE "medications" ADD CONSTRAINT "medications_droneId_fkey" FOREIGN KEY ("droneId") REFERENCES "drones"("id") ON DELETE SET NULL ON UPDATE CASCADE;
