// src/routes/medication.routes.ts

import { Router } from "express";
import { MedicationController } from "../controllers/medication.controller.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validateImagePresence } from "../middlewares/validateImage.middleware.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  assignMedicationToDroneSchema,
  deleteMedicationSchema,
  getMedicationByCodeSchema,
  getMedicationByIdSchema,
  listMedicationsSchema,
  registerMedicationSchema,
  unloadMedicationSchema,
  updateMedicationSchema,
} from "../models/medication.model.js";

const router = Router();

/**
 * @route GET /api/medications
 * @desc List all medications with filtering and pagination
 * @access Public
 */
router.get(
  "/",
  validateRequest(listMedicationsSchema),
  MedicationController.listMedications
);

/**
 * @route POST /api/medications
 * @desc Register a new medication
 * @access Public
 * @upload  Single image file (field name: "image")
 */
router.post(
  "/",
  upload.single("image"),
  validateImagePresence(false),
  validateRequest(registerMedicationSchema),
  MedicationController.registerMedication
);

/**
 * @route GET /api/medications/code/:code
 * @desc Get medication by code
 * @desc Must be before /:medicationId to avoid route conflict
 * @access Public
 */
router.get(
  "/code/:code",
  validateRequest(getMedicationByCodeSchema),
  MedicationController.getMedicationByCode
);

/**
 * @route GET /api/medications/:medicationId
 * @desc Get medication by ID
 * @access Public
 */
router.get(
  "/:medicationId",
  validateRequest(getMedicationByIdSchema),
  MedicationController.getMedicationById
);

/**
 * @route PUT /api/medications/:medicationId
 * @desc Update medication details
 * @access Public
 * @upload  Single image file (field name: "image") - optional
 */
router.put(
  "/:medicationId",
  upload.single("image"),
  validateImagePresence(false),
  validateRequest(updateMedicationSchema),
  MedicationController.updateMedication
);

/**
 * @route DELETE /api/medications/:medicationId
 * @desc Soft delete a medication
 * @access Public
 */
router.delete(
  "/:medicationId",
  validateRequest(deleteMedicationSchema),
  MedicationController.deleteMedication
);

/**
 * @route PATCH /api/medications/:medicationId/unload
 * @desc Unload medication from drone
 * @access Public
 */
router.patch(
  "/:medicationId/unload",
  validateRequest(unloadMedicationSchema),
  MedicationController.unloadMedication
);

/**
 * @route PATCH /api/medications/:medicationId/assign
 * @desc Assign medication to drone
 * @access Public
 */
router.patch(
  "/:medicationId/assign",
  validateRequest(assignMedicationToDroneSchema),
  MedicationController.assignMedicationToDrone
);

export default router;
