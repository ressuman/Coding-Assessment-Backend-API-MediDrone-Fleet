// src/tests/medication.test.ts

import prisma from "../config/prisma.client.js";
import { MedicationService } from "../services/medication.service.js";
import { createTestMedication } from "./setup.js";

describe("Medication Service - Unit Tests", () => {
  describe("1. Medication Validations", () => {
    it("should create medication with name containing letters, numbers, hyphens, and underscores", async () => {
      const validNames = [
        "Aspirin_500mg",
        "Pain-Relief",
        "Med123",
        "Test_Med-001",
      ];

      for (const name of validNames) {
        const medication = await createTestMedication({
          name,
          code: `CODE_${Math.random().toString(36).substring(7).toUpperCase()}`,
        });

        expect(medication.name).toBe(name);
        expect(medication.name).toMatch(/^[a-zA-Z0-9_-]+$/);
      }
    });

    it("should create medication with code containing uppercase letters, numbers, and underscores", async () => {
      const validCodes = [
        "ASPIRIN_500",
        "MED_001",
        "PAIN_RELIEF_2024",
        "ABC123_XYZ",
      ];

      for (const code of validCodes) {
        const medication = await createTestMedication({
          code,
          name: `Med_${Math.random().toString(36).substring(7)}`,
        });

        expect(medication.code).toBe(code);
        expect(medication.code).toMatch(/^[A-Z0-9_]+$/);
      }
    });

    it("should create medication with positive weight", async () => {
      const weights = [0.01, 1.5, 50.75, 100, 999.99];

      for (const weight of weights) {
        const medication = await createTestMedication({
          weight,
          code: `WEIGHT_${Math.random()
            .toString(36)
            .substring(7)
            .toUpperCase()}`,
        });

        expect(Number(medication.weight)).toBeGreaterThan(0);
        expect(Number(medication.weight)).toBe(weight);
      }
    });

    it("should enforce weight precision (2 decimal places)", async () => {
      const medication = await createTestMedication({
        weight: 50.75,
        code: "PRECISION_TEST",
      });

      expect(Number(medication.weight)).toBe(50.75);
    });

    it("should require image field (URL or base64)", async () => {
      const imageFormats = [
        "https://example.com/image.jpg",
        "http://test.com/med-image.png",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      ];

      for (const image of imageFormats) {
        const medication = await createTestMedication({
          image,
          code: `IMG_${Math.random().toString(36).substring(7).toUpperCase()}`,
        });

        expect(medication.image).toBeDefined();
        expect(medication.image.length).toBeGreaterThan(0);
      }
    });

    it("should enforce unique medication code", async () => {
      const uniqueCode = "UNIQUE_CODE_001";

      await createTestMedication({ code: uniqueCode });

      // Attempt to create duplicate should fail at database level
      await expect(
        createTestMedication({ code: uniqueCode })
      ).rejects.toThrow();
    });

    it("should allow medication weight up to maximum limit", async () => {
      const medication = await createTestMedication({
        weight: 99999.99,
        code: "MAX_WEIGHT",
      });

      expect(Number(medication.weight)).toBe(99999.99);
    });

    it("should store medication name with max 255 characters", async () => {
      const longName = "A".repeat(255);
      const medication = await createTestMedication({
        name: longName,
        code: "LONG_NAME_TEST",
      });

      expect(medication.name.length).toBe(255);
    });

    it("should store medication code with max 100 characters", async () => {
      const longCode = "A".repeat(100);
      const medication = await createTestMedication({
        code: longCode,
        name: "Long_Code_Test",
      });

      expect(medication.code.length).toBe(100);
    });
  });

  describe("2. Register a new medication", () => {
    it("should successfully register medication with all required fields", async () => {
      const medicationData = {
        name: "Paracetamol_500mg",
        weight: 50.5,
        code: "PARA_500",
        image: "https://example.com/paracetamol.jpg",
      };

      const medication = await MedicationService.registerMedication(
        medicationData
      );

      expect(medication).toBeDefined();
      expect(medication.id).toBeDefined();
      expect(medication.name).toBe(medicationData.name);
      expect(Number(medication.weight)).toBe(medicationData.weight);
      expect(medication.code).toBe(medicationData.code);
      expect(medication.image).toBe(medicationData.image);
      expect(medication.droneId).toBeNull();
    });

    it("should create medication with valid name regex pattern", async () => {
      const validNames = [
        "Med-001",
        "Test_Medication",
        "Drug123",
        "Pain_Relief-2024",
      ];

      for (const name of validNames) {
        const medication = await MedicationService.registerMedication({
          name,
          weight: 50,
          code: `CODE_${Math.random().toString(36).substring(7).toUpperCase()}`,
          image: "https://example.com/image.jpg",
        });

        expect(medication.name).toMatch(/^[a-zA-Z0-9_-]+$/);
      }
    });

    it("should create medication with valid code regex pattern (uppercase only)", async () => {
      const validCodes = [
        "MED_001",
        "ASPIRIN_500",
        "TEST123",
        "PAIN_RELIEF_2024",
      ];

      for (const code of validCodes) {
        const medication = await MedicationService.registerMedication({
          name: `Med_${Math.random().toString(36).substring(7)}`,
          weight: 50,
          code,
          image: "https://example.com/image.jpg",
        });

        expect(medication.code).toMatch(/^[A-Z0-9_]+$/);
      }
    });

    it("should initialize droneId as null for new medications", async () => {
      const medication = await MedicationService.registerMedication({
        name: "Test_Med",
        weight: 100,
        code: "UNASSIGNED_MED",
        image: "https://example.com/image.jpg",
      });

      expect(medication.droneId).toBeNull();
    });
  });

  describe("3. Medication availability", () => {
    it("should identify medication as available when not assigned to drone", async () => {
      const medication = await createTestMedication({ droneId: null });

      expect(medication.droneId).toBeNull();
    });

    it("should identify medication as unavailable when assigned to drone", async () => {
      // ✅ Fix: Create a real drone first
      const drone = await prisma.drone.create({
        data: {
          model: "Heavyweight",
          weightLimit: 500,
          batteryCapacity: 100,
        },
      });

      // ✅ Now create medication with valid droneId
      const medication = await createTestMedication({
        droneId: drone.id,
      });

      expect(medication.droneId).not.toBeNull();
      expect(medication.droneId).toBe(drone.id);
    });

    it("should list available medications (droneId is null)", async () => {
      // Create available medications
      await createTestMedication({ code: "AVAILABLE_001", droneId: null });
      await createTestMedication({ code: "AVAILABLE_002", droneId: null });

      // ✅ Fix: Create a real drone first
      const drone = await prisma.drone.create({
        data: {
          model: "Heavyweight",
          weightLimit: 500,
          batteryCapacity: 100,
        },
      });

      // Create unavailable medication with valid droneId
      await createTestMedication({
        code: "UNAVAILABLE_001",
        droneId: drone.id, // ✅ Now uses real drone ID
      });

      const result = await MedicationService.listMedications({
        available: true,
        page: 1,
        limit: 10,
      });

      expect(result.medications).toHaveLength(2);
      result.medications.forEach((med) => {
        expect(med.droneId).toBeNull();
      });
    });
  });

  describe("4. Medication weight constraints", () => {
    it("should accept decimal weights with 2 decimal places", async () => {
      const weights = [10.25, 50.99, 123.45, 0.01];

      for (const weight of weights) {
        const medication = await createTestMedication({
          weight,
          code: `WEIGHT_${weight.toString().replace(".", "_")}`,
        });

        expect(Number(medication.weight)).toBe(weight);
      }
    });

    it("should handle minimum positive weight", async () => {
      const medication = await createTestMedication({
        weight: 0.01,
        code: "MIN_WEIGHT",
      });

      expect(Number(medication.weight)).toBe(0.01);
      expect(Number(medication.weight)).toBeGreaterThan(0);
    });

    it("should handle maximum weight limit", async () => {
      const medication = await createTestMedication({
        weight: 99999.99,
        code: "MAX_WEIGHT_TEST",
      });

      expect(Number(medication.weight)).toBe(99999.99);
      expect(Number(medication.weight)).toBeLessThanOrEqual(99999.99);
    });
  });

  describe("5. Soft delete functionality", () => {
    it("should soft delete medication by setting deletedAt timestamp", async () => {
      const medication = await createTestMedication({ code: "TO_DELETE" });

      const deleted = await MedicationService.deleteMedication(medication.id);

      expect(deleted.deletedAt).not.toBeNull();
      expect(deleted.deletedAt).toBeInstanceOf(Date);
    });

    it("should not retrieve soft-deleted medications", async () => {
      const medication = await createTestMedication({ code: "DELETED_MED" });

      await MedicationService.deleteMedication(medication.id);

      const retrieved = await MedicationService.getMedicationById(
        medication.id
      );

      expect(retrieved).toBeNull();
    });

    it("should exclude soft-deleted medications from list queries", async () => {
      await createTestMedication({ code: "ACTIVE_001" });
      await createTestMedication({ code: "ACTIVE_002" });
      const deleted = await createTestMedication({ code: "DELETED_001" });

      await MedicationService.deleteMedication(deleted.id);

      const result = await MedicationService.listMedications({
        page: 1,
        limit: 10,
      });

      expect(result.medications).toHaveLength(2);
      expect(result.medications.map((m) => m.code)).not.toContain(
        "DELETED_001"
      );
    });
  });

  describe("6. Medication code uniqueness", () => {
    it("should verify medication code is unique", async () => {
      const code = "UNIQUE_TEST_001";

      await createTestMedication({ code });

      const isUnique = await MedicationService.isCodeUnique(code);
      expect(isUnique).toBe(false);
    });

    it("should return true for non-existent code", async () => {
      const isUnique = await MedicationService.isCodeUnique(
        "NON_EXISTENT_CODE"
      );
      expect(isUnique).toBe(true);
    });

    it("should allow reuse of code from soft-deleted medication", async () => {
      const code = "REUSABLE_CODE";

      const medication = await createTestMedication({ code });
      await MedicationService.deleteMedication(medication.id);

      const isUnique = await MedicationService.isCodeUnique(code);
      expect(isUnique).toBe(true);
    });
  });

  describe("7. Medication search and filtering", () => {
    it("should search medications by code (exact match)", async () => {
      await createTestMedication({ code: "SEARCH_CODE_001", name: "Med_A" });
      await createTestMedication({ code: "SEARCH_CODE_002", name: "Med_B" });

      const result = await MedicationService.listMedications({
        code: "SEARCH_CODE_001",
        page: 1,
        limit: 10,
      });

      expect(result.medications).toHaveLength(1);
      expect(result.medications[0].code).toBe("SEARCH_CODE_001");
    });

    it("should search medications by name (partial match)", async () => {
      await createTestMedication({ code: "NAME_001", name: "Aspirin_500mg" });
      await createTestMedication({ code: "NAME_002", name: "Aspirin_100mg" });
      await createTestMedication({ code: "NAME_003", name: "Ibuprofen_400mg" });

      const result = await MedicationService.listMedications({
        name: "Aspirin",
        page: 1,
        limit: 10,
      });

      expect(result.medications).toHaveLength(2);
      result.medications.forEach((med) => {
        expect(med.name).toContain("Aspirin");
      });
    });

    it("should support pagination", async () => {
      // Create 5 medications
      for (let i = 1; i <= 5; i++) {
        await createTestMedication({
          code: `PAGE_TEST_${i.toString().padStart(3, "0")}`,
          name: `Med_${i}`,
        });
      }

      const page1 = await MedicationService.listMedications({
        page: 1,
        limit: 2,
      });

      const page2 = await MedicationService.listMedications({
        page: 2,
        limit: 2,
      });

      expect(page1.medications).toHaveLength(2);
      expect(page2.medications).toHaveLength(2);
      expect(page1.pagination.page).toBe(1);
      expect(page2.pagination.page).toBe(2);
      expect(page1.pagination.totalPages).toBe(3);
    });
  });

  describe("8. Medication assignment validation", () => {
    it("should verify medication exists before operations", async () => {
      const exists = await MedicationService.exists("fake-id");
      expect(exists).toBe(false);
    });

    it("should confirm medication exists for valid ID", async () => {
      const medication = await createTestMedication({ code: "EXISTS_TEST" });

      const exists = await MedicationService.exists(medication.id);
      expect(exists).toBe(true);
    });

    it("should not count soft-deleted medications as existing", async () => {
      const medication = await createTestMedication({ code: "DELETED_EXISTS" });
      await MedicationService.deleteMedication(medication.id);

      const exists = await MedicationService.exists(medication.id);
      expect(exists).toBe(false);
    });
  });
});
