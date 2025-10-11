// src/tests/setup.ts

import { DroneModel, DroneState } from "@prisma/client";
import prisma from "../config/prisma.client.js";

// Set test timeout
jest.setTimeout(30000);

// Mock Cloudinary to avoid actual uploads during tests
jest.mock("../config/cloudinary.config.js", () => ({
  default: {
    uploader: {
      upload_stream: jest.fn(),
      destroy: jest.fn(),
    },
  },
}));

// Clean up database before each test
beforeEach(async () => {
  // Delete test data in correct order (medications first due to foreign key)
  await prisma.medication.deleteMany({});
  await prisma.drone.deleteMany({});
});

// Close database connection after all tests
afterAll(async () => {
  await prisma.$disconnect();
});

/**
 * Create a test drone with default values
 */
export async function createTestDrone(overrides: any = {}) {
  return await prisma.drone.create({
    data: {
      model: DroneModel.Middleweight,
      weightLimit: 500,
      batteryCapacity: 100,
      state: DroneState.IDLE,
      ...overrides,
    },
  });
}

/**
 * Create a test medication with default values
 */
export async function createTestMedication(overrides: any = {}) {
  const uniqueCode =
    overrides.code ||
    `TEST_${Date.now()}_${Math.random()
      .toString(36)
      .substring(7)
      .toUpperCase()}`;

  // If droneId is provided but not null, verify the drone exists
  // Otherwise, create the medication without droneId
  const data: any = {
    name: "Test_Medication",
    weight: 50.5,
    code: uniqueCode,
    image: "https://example.com/image.jpg",
    ...overrides,
  };

  // Remove droneId if it's provided but drone doesn't exist
  // This prevents foreign key constraint violations
  if (data.droneId && data.droneId !== null) {
    const droneExists = await prisma.drone.findUnique({
      where: { id: data.droneId },
    });

    if (!droneExists) {
      await prisma.drone.create({
        data: {
          id: data.droneId, // Use the provided ID
          model: "Heavyweight",
          weightLimit: 500,
          batteryCapacity: 100,
        },
      });
    }
  }

  return await prisma.medication.create({
    data,
  });
}
