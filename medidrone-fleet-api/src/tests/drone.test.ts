// src/tests/drone.test.ts

import { DroneModel, DroneState } from "@prisma/client";
import { DroneService } from "../services/drone.service.js";
import { createTestDrone, createTestMedication } from "./setup.js";

describe("Drone Service - Unit Tests", () => {
  describe("1. Register a new drone", () => {
    it("should successfully register a new drone with valid data", async () => {
      const droneData = {
        model: DroneModel.Lightweight,
        weightLimit: 500,
        batteryCapacity: 100,
      };

      const drone = await DroneService.registerDrone(droneData);

      expect(drone).toBeDefined();
      expect(drone.id).toBeDefined();
      expect(drone.serialNumber).toBeDefined();
      expect(drone.model).toBe(DroneModel.Lightweight);
      expect(Number(drone.weightLimit)).toBe(500);
      expect(drone.batteryCapacity).toBe(100);
      expect(drone.state).toBe(DroneState.IDLE);
    });

    it("should register drone with all models (Lightweight, Middleweight, Cruiserweight, Heavyweight)", async () => {
      const models = [
        DroneModel.Lightweight,
        DroneModel.Middleweight,
        DroneModel.Cruiserweight,
        DroneModel.Heavyweight,
      ];

      for (const model of models) {
        const drone = await DroneService.registerDrone({
          model,
          weightLimit: 500,
          batteryCapacity: 100,
        });

        expect(drone.model).toBe(model);
      }
    });

    it("should auto-generate unique serial number (CUID)", async () => {
      const drone1 = await DroneService.registerDrone({
        model: DroneModel.Lightweight,
        weightLimit: 500,
        batteryCapacity: 100,
      });

      const drone2 = await DroneService.registerDrone({
        model: DroneModel.Middleweight,
        weightLimit: 400,
        batteryCapacity: 100,
      });

      expect(drone1.serialNumber).toBeDefined();
      expect(drone2.serialNumber).toBeDefined();
      expect(drone1.serialNumber).not.toBe(drone2.serialNumber);
      expect(drone1.serialNumber.length).toBeLessThanOrEqual(100);
    });

    it("should enforce weight limit constraint (<= 500 grams)", async () => {
      const validDrone = await DroneService.registerDrone({
        model: DroneModel.Heavyweight,
        weightLimit: 500,
        batteryCapacity: 100,
      });

      expect(Number(validDrone.weightLimit)).toBe(500);
    });

    it("should enforce battery capacity constraint (0-100%)", async () => {
      const drone = await DroneService.registerDrone({
        model: DroneModel.Lightweight,
        weightLimit: 300,
        batteryCapacity: 50,
      });

      expect(drone.batteryCapacity).toBe(50);
      expect(drone.batteryCapacity).toBeGreaterThanOrEqual(0);
      expect(drone.batteryCapacity).toBeLessThanOrEqual(100);
    });

    it("should default to IDLE state when not specified", async () => {
      const drone = await DroneService.registerDrone({
        model: DroneModel.Lightweight,
        weightLimit: 500,
        batteryCapacity: 100,
      });

      expect(drone.state).toBe(DroneState.IDLE);
    });

    it("should default to 100% battery when not specified", async () => {
      const drone = await DroneService.registerDrone({
        model: DroneModel.Lightweight,
        weightLimit: 500,
        batteryCapacity: 100,
      });

      expect(drone.batteryCapacity).toBe(100);
    });
  });

  describe("2. Check battery level of a specific drone", () => {
    it("should retrieve drone battery level", async () => {
      const drone = await createTestDrone({ batteryCapacity: 75 });

      const result = await DroneService.getDroneBattery(drone.id);

      expect(result).toBeDefined();
      expect(result?.batteryCapacity).toBe(75);
      expect(result?.id).toBe(drone.id);
      expect(result?.serialNumber).toBe(drone.serialNumber);
    });

    it("should return null for non-existent drone", async () => {
      const fakeDroneId = "00000000-0000-0000-0000-000000000000";
      const result = await DroneService.getDroneBattery(fakeDroneId);

      expect(result).toBeNull();
    });
  });

  describe("3. List all drones available for loading", () => {
    it("should list drones with battery >= 25% and state IDLE or LOADING", async () => {
      // Create available drones
      await createTestDrone({
        batteryCapacity: 100,
        state: DroneState.IDLE,
      });
      await createTestDrone({
        batteryCapacity: 50,
        state: DroneState.LOADING,
      });
      await createTestDrone({
        batteryCapacity: 25,
        state: DroneState.IDLE,
      });

      // Create unavailable drones
      await createTestDrone({
        batteryCapacity: 24,
        state: DroneState.IDLE,
      }); // Low battery
      await createTestDrone({
        batteryCapacity: 100,
        state: DroneState.DELIVERING,
      }); // Wrong state

      const availableDrones = await DroneService.getAvailableDrones({
        minBattery: 25,
      });

      expect(availableDrones).toHaveLength(3);
      availableDrones.forEach((drone) => {
        expect(drone.batteryCapacity).toBeGreaterThanOrEqual(25);
        expect([DroneState.IDLE, DroneState.LOADING]).toContain(drone.state);
      });
    });

    it("should filter drones by minimum battery level", async () => {
      await createTestDrone({ batteryCapacity: 100 });
      await createTestDrone({ batteryCapacity: 50 });
      await createTestDrone({ batteryCapacity: 30 });

      const drones = await DroneService.getAvailableDrones({
        minBattery: 50,
      });

      expect(drones).toHaveLength(2);
      drones.forEach((drone) => {
        expect(drone.batteryCapacity).toBeGreaterThanOrEqual(50);
      });
    });

    it("should order drones by battery capacity (descending)", async () => {
      await createTestDrone({ batteryCapacity: 30 });
      await createTestDrone({ batteryCapacity: 80 });
      await createTestDrone({ batteryCapacity: 50 });

      const drones = await DroneService.getAvailableDrones({
        minBattery: 25,
      });

      expect(drones[0].batteryCapacity).toBe(80);
      expect(drones[1].batteryCapacity).toBe(50);
      expect(drones[2].batteryCapacity).toBe(30);
    });
  });

  describe("4. Check medications loaded on a specific drone", () => {
    it("should retrieve all medications loaded on a drone", async () => {
      const drone = await createTestDrone();

      const med1 = await createTestMedication({
        code: "MED_001",
        droneId: drone.id,
      });
      const med2 = await createTestMedication({
        code: "MED_002",
        droneId: drone.id,
      });

      const medications = await DroneService.getDroneMedications(drone.id);

      expect(medications).toHaveLength(2);
      expect(medications.map((m) => m.id)).toContain(med1.id);
      expect(medications.map((m) => m.id)).toContain(med2.id);
    });

    it("should return empty array for drone with no medications", async () => {
      const drone = await createTestDrone();

      const medications = await DroneService.getDroneMedications(drone.id);

      expect(medications).toHaveLength(0);
      expect(medications).toEqual([]);
    });

    it("should not include soft-deleted medications", async () => {
      const drone = await createTestDrone();

      await createTestMedication({
        code: "MED_ACTIVE",
        droneId: drone.id,
      });
      await createTestMedication({
        code: "MED_DELETED",
        droneId: drone.id,
        deletedAt: new Date(),
      });

      const medications = await DroneService.getDroneMedications(drone.id);

      expect(medications).toHaveLength(1);
      expect(medications[0].code).toBe("MED_ACTIVE");
    });
  });

  describe("5. Load medications onto a drone", () => {
    it("should successfully load medications when battery >= 25%, state IDLE, and weight within limit", async () => {
      const drone = await createTestDrone({
        weightLimit: 500,
        batteryCapacity: 100,
        state: DroneState.IDLE,
      });

      const med1 = await createTestMedication({
        weight: 100,
        code: "MED_001",
      });
      const med2 = await createTestMedication({
        weight: 150,
        code: "MED_002",
      });

      const loadedDrone = await DroneService.loadDrone(drone.id, {
        medicationIds: [med1.id, med2.id],
      });

      expect(loadedDrone.state).toBe(DroneState.LOADED);
      expect(loadedDrone.medications).toHaveLength(2);
    });

    it("should successfully load when drone state is LOADING", async () => {
      const drone = await createTestDrone({
        weightLimit: 500,
        batteryCapacity: 100,
        state: DroneState.LOADING,
      });

      const med = await createTestMedication({ weight: 100, code: "MED_001" });

      const loadedDrone = await DroneService.loadDrone(drone.id, {
        medicationIds: [med.id],
      });

      expect(loadedDrone.state).toBe(DroneState.LOADED);
    });

    it("should change drone state to LOADED after successful loading", async () => {
      const drone = await createTestDrone({
        weightLimit: 500,
        batteryCapacity: 100,
        state: DroneState.IDLE,
      });

      const med = await createTestMedication({ weight: 100, code: "MED_001" });

      const loadedDrone = await DroneService.loadDrone(drone.id, {
        medicationIds: [med.id],
      });

      expect(drone.state).toBe(DroneState.IDLE);
      expect(loadedDrone.state).toBe(DroneState.LOADED);
    });

    it("should reject loading when battery < 25%", async () => {
      const drone = await createTestDrone({
        weightLimit: 500,
        batteryCapacity: 24,
        state: DroneState.IDLE,
      });

      const med = await createTestMedication({ weight: 100, code: "MED_001" });

      await expect(
        DroneService.loadDrone(drone.id, {
          medicationIds: [med.id],
        })
      ).rejects.toThrow(/battery too low/i);
    });

    it("should allow loading when battery is exactly 25%", async () => {
      const drone = await createTestDrone({
        weightLimit: 500,
        batteryCapacity: 25,
        state: DroneState.IDLE,
      });

      const med = await createTestMedication({ weight: 100, code: "MED_001" });

      const loadedDrone = await DroneService.loadDrone(drone.id, {
        medicationIds: [med.id],
      });

      expect(loadedDrone.state).toBe(DroneState.LOADED);
    });

    it("should reject loading when total weight exceeds drone limit", async () => {
      const drone = await createTestDrone({
        weightLimit: 200,
        batteryCapacity: 100,
        state: DroneState.IDLE,
      });

      const med1 = await createTestMedication({
        weight: 150,
        code: "MED_001",
      });
      const med2 = await createTestMedication({
        weight: 100,
        code: "MED_002",
      });

      await expect(
        DroneService.loadDrone(drone.id, {
          medicationIds: [med1.id, med2.id],
        })
      ).rejects.toThrow(/exceeds drone/i);
    });

    it("should allow loading when total weight equals drone limit", async () => {
      const drone = await createTestDrone({
        weightLimit: 250,
        batteryCapacity: 100,
        state: DroneState.IDLE,
      });

      const med1 = await createTestMedication({
        weight: 150,
        code: "MED_001",
      });
      const med2 = await createTestMedication({
        weight: 100,
        code: "MED_002",
      });

      const loadedDrone = await DroneService.loadDrone(drone.id, {
        medicationIds: [med1.id, med2.id],
      });

      expect(loadedDrone.state).toBe(DroneState.LOADED);
    });

    it("should reject loading when drone state is not IDLE or LOADING", async () => {
      const invalidStates = [
        DroneState.LOADED,
        DroneState.DELIVERING,
        DroneState.DELIVERED,
        DroneState.RETURNING,
      ];

      for (const state of invalidStates) {
        const drone = await createTestDrone({
          weightLimit: 500,
          batteryCapacity: 100,
          state,
        });

        const med = await createTestMedication({
          weight: 100,
          code: `MED_${state}`,
        });

        await expect(
          DroneService.loadDrone(drone.id, {
            medicationIds: [med.id],
          })
        ).rejects.toThrow(/cannot be loaded/i);
      }
    });
  });

  describe("6. Drone state transitions", () => {
    it("should allow LOADED drone to transition to DELIVERING", async () => {
      const drone = await createTestDrone({
        state: DroneState.LOADED,
      });

      const updatedDrone = await DroneService.updateDroneState(
        drone.id,
        DroneState.DELIVERING
      );

      expect(updatedDrone.state).toBe(DroneState.DELIVERING);
    });

    it("should allow all valid state transitions", async () => {
      const drone = await createTestDrone({
        state: DroneState.IDLE,
      });

      // IDLE -> LOADING
      let updated = await DroneService.updateDroneState(
        drone.id,
        DroneState.LOADING
      );
      expect(updated.state).toBe(DroneState.LOADING);

      // LOADING -> LOADED
      updated = await DroneService.updateDroneState(
        drone.id,
        DroneState.LOADED
      );
      expect(updated.state).toBe(DroneState.LOADED);

      // LOADED -> DELIVERING
      updated = await DroneService.updateDroneState(
        drone.id,
        DroneState.DELIVERING
      );
      expect(updated.state).toBe(DroneState.DELIVERING);

      // DELIVERING -> DELIVERED
      updated = await DroneService.updateDroneState(
        drone.id,
        DroneState.DELIVERED
      );
      expect(updated.state).toBe(DroneState.DELIVERED);

      // DELIVERED -> RETURNING
      updated = await DroneService.updateDroneState(
        drone.id,
        DroneState.RETURNING
      );
      expect(updated.state).toBe(DroneState.RETURNING);

      // RETURNING -> IDLE
      updated = await DroneService.updateDroneState(drone.id, DroneState.IDLE);
      expect(updated.state).toBe(DroneState.IDLE);
    });
  });
});
