// src/controllers/medication.controller.ts

import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import {
  ListMedicationsQuery,
  RegisterMedicationInput,
  UpdateMedicationInput,
} from "../models/medication.model.js";
import { MedicationService } from "../services/medication.service.js";
import { ApiResponse } from "../utils/apiResponse.js";

export class MedicationController {
  /**
   * POST /api/medications
   * Register a new medication
   */
  static readonly registerMedication = asyncHandler(
    async (req: Request, res: Response) => {
      const data: RegisterMedicationInput = req.body;
      const imageBuffer = req.file?.buffer;

      // Ensure at least one image source (file upload or URL/base64 in body)
      if (!imageBuffer && !data.image) {
        return ApiResponse.badRequest(
          res,
          "Image is required — please upload a file or provide a URL/base64 string."
        );
      }

      const medication = await MedicationService.registerMedication(
        data,
        imageBuffer
      );
      return ApiResponse.created(
        res,
        "Medication registered successfully",
        medication
      );
    }
  );

  /**
   * GET /api/medications/:medicationId
   * Get medication by ID
   */
  static readonly getMedicationById = asyncHandler(
    async (req: Request, res: Response) => {
      const { medicationId } = req.params;
      const medication = await MedicationService.getMedicationById(
        medicationId
      );

      if (!medication) {
        return ApiResponse.notFound(res, "Medication");
      }

      return ApiResponse.success(
        res,
        "Medication retrieved successfully",
        medication
      );
    }
  );

  /**
   * GET /api/medications/code/:code
   * Get medication by code
   */
  static readonly getMedicationByCode = asyncHandler(
    async (req: Request, res: Response) => {
      const { code } = req.params;
      const medication = await MedicationService.getMedicationByCode(code);

      if (!medication) {
        return ApiResponse.notFound(res, "Medication");
      }

      return ApiResponse.success(
        res,
        "Medication retrieved successfully",
        medication
      );
    }
  );

  /**
   * PUT /api/medications/:medicationId
   * Update medication details
   */
  static readonly updateMedication = asyncHandler(
    async (req: Request, res: Response) => {
      const { medicationId } = req.params;
      const data: UpdateMedicationInput = req.body;

      // Get uploaded file buffer from multer
      const imageBuffer = req.file?.buffer;

      // Check if medication exists
      const exists = await MedicationService.exists(medicationId);
      if (!exists) {
        return ApiResponse.notFound(res, "Medication");
      }

      const medication = await MedicationService.updateMedication(
        medicationId,
        data,
        imageBuffer
      );
      return ApiResponse.success(
        res,
        "Medication updated successfully",
        medication
      );
    }
  );

  /**
   * GET /api/medications
   * List all medications with filtering and pagination
   */
  static readonly listMedications = asyncHandler(
    async (req: Request, res: Response) => {
      const query: ListMedicationsQuery = req.query as any;
      const result = await MedicationService.listMedications(query);
      return ApiResponse.success(
        res,
        "Medications retrieved successfully",
        result
      );
    }
  );

  /**
   * PATCH /api/medications/:medicationId/unload
   * Unload medication from drone
   */
  static readonly unloadMedication = asyncHandler(
    async (req: Request, res: Response) => {
      const { medicationId } = req.params;

      // Check if medication exists
      const exists = await MedicationService.exists(medicationId);
      if (!exists) {
        return ApiResponse.notFound(res, "Medication");
      }

      const medication = await MedicationService.unloadMedication(medicationId);
      return ApiResponse.success(
        res,
        "Medication unloaded from drone successfully",
        medication
      );
    }
  );

  /**
   * PATCH /api/medications/:medicationId/assign
   * Assign medication to drone
   */
  static readonly assignMedicationToDrone = asyncHandler(
    async (req: Request, res: Response) => {
      const { medicationId } = req.params;
      const { droneId } = req.body;

      // Check if medication exists
      const exists = await MedicationService.exists(medicationId);
      if (!exists) {
        return ApiResponse.notFound(res, "Medication");
      }

      const medication = await MedicationService.assignMedicationToDrone(
        medicationId,
        droneId
      );
      return ApiResponse.success(
        res,
        "Medication assigned to drone successfully",
        medication
      );
    }
  );

  /**
   * DELETE /api/medications/:medicationId
   * Soft delete a medication
   */
  static readonly deleteMedication = asyncHandler(
    async (req: Request, res: Response) => {
      const { medicationId } = req.params;

      // Check if medication exists
      const exists = await MedicationService.exists(medicationId);
      if (!exists) {
        return ApiResponse.notFound(res, "Medication");
      }

      await MedicationService.deleteMedication(medicationId);
      return ApiResponse.success(res, "Medication deleted successfully");
    }
  );
}
