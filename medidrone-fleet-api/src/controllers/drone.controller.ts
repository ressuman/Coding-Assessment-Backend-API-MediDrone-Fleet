// src/controllers/drone.controller.ts

import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import {
  GetAvailableDronesQuery,
  ListDronesQuery,
  LoadDroneInput,
  RegisterDroneInput,
  UpdateDroneInput,
  UpdateDroneStateInput,
} from "../models/drone.model.js";
import { DroneService } from "../services/drone.service.js";
import { ApiResponse } from "../utils/apiResponse.js";

export class DroneController {
  /**
   * POST /api/drones
   * Register a new drone
   */
  static readonly registerDrone = asyncHandler(
    async (req: Request, res: Response) => {
      const data: RegisterDroneInput = req.body;
      const drone = await DroneService.registerDrone(data);
      return ApiResponse.created(res, "Drone registered successfully", drone);
    }
  );

  /**
   * GET /api/drones/:droneId
   * Get drone by ID
   */
  static readonly getDroneById = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const drone = await DroneService.getDroneById(droneId);

      if (!drone) {
        return ApiResponse.notFound(res, "Drone");
      }

      return ApiResponse.success(res, "Drone retrieved successfully", drone);
    }
  );

  /**
   * PUT /api/drones/:droneId
   * Update drone details
   */
  static readonly updateDrone = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const data: UpdateDroneInput = req.body;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      const drone = await DroneService.updateDrone(droneId, data);
      return ApiResponse.success(res, "Drone updated successfully", drone);
    }
  );

  /**
   * PATCH /api/drones/:droneId/state
   * Update drone state
   */
  static readonly updateDroneState = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const { state }: UpdateDroneStateInput = req.body;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      const drone = await DroneService.updateDroneState(droneId, state);
      return ApiResponse.success(
        res,
        "Drone state updated successfully",
        drone
      );
    }
  );

  /**
   * PATCH /api/drones/:droneId/battery
   * Update drone battery capacity
   */
  static readonly updateDroneBattery = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const { batteryCapacity } = req.body;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      const drone = await DroneService.updateDroneBattery(
        droneId,
        batteryCapacity
      );
      return ApiResponse.success(
        res,
        "Drone battery updated successfully",
        drone
      );
    }
  );

  /**
   * GET /api/drones/:droneId/battery
   * Get drone battery level
   */
  static readonly getDroneBattery = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const drone = await DroneService.getDroneBattery(droneId);

      if (!drone) {
        return ApiResponse.notFound(res, "Drone");
      }

      return ApiResponse.success(
        res,
        "Drone battery level retrieved successfully",
        {
          id: drone.id,
          serialNumber: drone.serialNumber,
          batteryCapacity: drone.batteryCapacity,
        }
      );
    }
  );

  /**
   * GET /api/drones/:droneId/medications
   * Get medications loaded on a drone
   */
  static readonly getDroneMedications = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      const medications = await DroneService.getDroneMedications(droneId);
      return ApiResponse.success(
        res,
        "Drone medications retrieved successfully",
        {
          medications,
          count: medications.length,
        }
      );
    }
  );

  /**
   * GET /api/drones/available
   * Get available drones for loading
   */
  static readonly getAvailableDrones = asyncHandler(
    async (req: Request, res: Response) => {
      // Extract and parse query params with defaults
      const query: GetAvailableDronesQuery = {
        minBattery: req.query.minBattery
          ? parseInt(req.query.minBattery as string, 10)
          : 25,
        state: req.query.state as any,
      };

      const drones = await DroneService.getAvailableDrones(query);
      return ApiResponse.success(
        res,
        "Available drones retrieved successfully",
        {
          drones,
          count: drones.length,
        }
      );
    }
  );

  /**
   * POST /api/drones/:droneId/load
   * Load medications onto a drone
   */
  static readonly loadDrone = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;
      const data: LoadDroneInput = req.body;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      const drone = await DroneService.loadDrone(droneId, data);
      return ApiResponse.success(
        res,
        "Medications loaded onto drone successfully",
        drone
      );
    }
  );

  /**
   * GET /api/drones
   * List all drones with pagination and filtering
   */
  static readonly listDrones = asyncHandler(
    async (req: Request, res: Response) => {
      // Extract and parse query params with defaults
      const query: ListDronesQuery = {
        state: req.query.state as any,
        minBattery: req.query.minBattery
          ? parseInt(req.query.minBattery as string, 10)
          : undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
      };

      const result = await DroneService.listDrones(query);
      return ApiResponse.success(res, "Drones retrieved successfully", result);
    }
  );

  /**
   * DELETE /api/drones/:droneId
   * Soft delete a drone
   */
  static readonly deleteDrone = asyncHandler(
    async (req: Request, res: Response) => {
      const { droneId } = req.params;

      // Check if drone exists
      const exists = await DroneService.exists(droneId);
      if (!exists) {
        return ApiResponse.notFound(res, "Drone");
      }

      await DroneService.deleteDrone(droneId);
      return ApiResponse.success(res, "Drone deleted successfully");
    }
  );
}
