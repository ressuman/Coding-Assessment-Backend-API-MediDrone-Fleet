// src/routes/drone.routes.ts

import { Router } from "express";
import { DroneController } from "../controllers/drone.controller.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  deleteDroneSchema,
  getAvailableDronesSchema,
  getDroneBatterySchema,
  getDroneByIdSchema,
  getDroneMedicationsSchema,
  listDronesSchema,
  loadDroneSchema,
  registerDroneSchema,
  updateDroneBatterySchema,
  updateDroneSchema,
  updateDroneStateSchema,
} from "../models/drone.model.js";

const router = Router();

/**
 * @route  GET /api/drones/available
 * @desc  Get available drones for loading
 * @desc  Must be before /:droneId to avoid route conflict
 * @access Public
 */
router.get(
  "/available",
  validateRequest(getAvailableDronesSchema),
  DroneController.getAvailableDrones
);

/**
 * @route GET /api/drones
 * @desc List all drones with pagination and filtering
 * @access Public
 */
router.get("/", validateRequest(listDronesSchema), DroneController.listDrones);

/**
 * @route POST /api/drones
 * @desc Register a new drone
 * @access Public
 */
router.post(
  "/",
  validateRequest(registerDroneSchema),
  DroneController.registerDrone
);

/**
 * @route GET /api/drones/:droneId
 * @desc Get drone by ID
 * @access Public
 */
router.get(
  "/:droneId",
  validateRequest(getDroneByIdSchema),
  DroneController.getDroneById
);

/**
 * @route PUT /api/drones/:droneId
 * @desc Update drone details
 * @access Public
 */
router.put(
  "/:droneId",
  validateRequest(updateDroneSchema),
  DroneController.updateDrone
);

/**
 * @route DELETE /api/drones/:droneId
 * @desc Soft delete a drone
 * @access Public
 */
router.delete(
  "/:droneId",
  validateRequest(deleteDroneSchema),
  DroneController.deleteDrone
);

/**
 * @route PATCH /api/drones/:droneId/state
 * @desc Update drone state
 * @access Public
 */
router.patch(
  "/:droneId/state",
  validateRequest(updateDroneStateSchema),
  DroneController.updateDroneState
);

/**
 * @route PATCH /api/drones/:droneId/battery
 * @desc Update drone battery capacity
 * @access Public
 */
router.patch(
  "/:droneId/battery",
  validateRequest(updateDroneBatterySchema),
  DroneController.updateDroneBattery
);

/**
 * @route GET /api/drones/:droneId/battery
 * @desc Get drone battery level
 * @access Public
 */
router.get(
  "/:droneId/battery",
  validateRequest(getDroneBatterySchema),
  DroneController.getDroneBattery
);

/**
 * @route GET /api/drones/:droneId/medications
 * @desc Get medications loaded on a drone
 * @access Public
 */
router.get(
  "/:droneId/medications",
  validateRequest(getDroneMedicationsSchema),
  DroneController.getDroneMedications
);

/**
 * @route POST /api/drones/:droneId/load
 * @desc Load medications onto a drone
 * @access Public
 */
router.post(
  "/:droneId/load",
  validateRequest(loadDroneSchema),
  DroneController.loadDrone
);

export default router;
