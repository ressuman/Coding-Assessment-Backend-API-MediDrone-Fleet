// src/models/drone.model.ts

import { DroneModel, DroneState } from "@prisma/client";
import { z } from "zod";

// ===================== DRONE SCHEMAS =====================

/**
 * Validation schema for registering a new drone
 */
export const registerDroneSchema = z.object({
  body: z.object({
    serialNumber: z
      .string()
      .max(100, "Serial number must not exceed 100 characters")
      .optional(),
    model: z.nativeEnum(DroneModel, {
      errorMap: () => ({
        message:
          "Model must be one of: Lightweight, Middleweight, Cruiserweight, Heavyweight",
      }),
    }),
    weightLimit: z
      .number({ required_error: "Weight limit is required" })
      .positive("Weight limit must be positive")
      .max(500, "Weight limit cannot exceed 500 grams")
      .refine((val) => Number(val.toFixed(1)) === val, {
        message: "Weight limit must have at most 1 decimal place",
      }),
    batteryCapacity: z
      .number()
      .int("Battery capacity must be an integer")
      .min(0, "Battery capacity cannot be negative")
      .max(100, "Battery capacity cannot exceed 100%")
      .optional()
      .default(100),
    state: z.nativeEnum(DroneState).default(DroneState.IDLE).optional(),
  }),
});

/**
 * Validation schema for updating drone information/details
 */
export const updateDroneSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
  body: z.object({
    model: z.nativeEnum(DroneModel).optional(),
    weightLimit: z
      .number()
      .positive("Weight limit must be positive")
      .max(500, "Weight limit cannot exceed 500 grams")
      .refine((val) => Number(val.toFixed(1)) === val, {
        message: "Weight limit must have at most 1 decimal place",
      })
      .optional(),
    batteryCapacity: z
      .number()
      .int("Battery capacity must be an integer")
      .min(0, "Battery capacity cannot be negative")
      .max(100, "Battery capacity cannot exceed 100%")
      .optional(),
    state: z.nativeEnum(DroneState).optional(),
  }),
});

/**
 * Validation schema for updating drone state (for state machine transitions)
 * State transitions:
 * IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
 */
export const updateDroneStateSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
  body: z.object({
    state: z.nativeEnum(DroneState, {
      errorMap: () => ({
        message:
          "State must be one of: IDLE, LOADING, LOADED, DELIVERING, DELIVERED, RETURNING",
      }),
    }),
  }),
});

/**
 * Check the battery level of a specific drone
 */
export const getDroneBatterySchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
});

/**
 * Check the medications loaded on a specific drone"
 */
export const getDroneMedicationsSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
});

/**
 * List all drones available for loading
 * Query params for filtering available drones
 */
export const getAvailableDronesSchema = z.object({
  query: z.object({
    minBattery: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 25))
      .pipe(z.number().min(0).max(100))
      .default("25"),
    state: z.nativeEnum(DroneState).optional(),
  }),
});

/**
 * Validation schema for updating drone battery
 */
export const updateDroneBatterySchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
  body: z.object({
    batteryCapacity: z
      .number()
      .int("Battery capacity must be an integer")
      .min(0, "Battery capacity cannot be negative")
      .max(100, "Battery capacity cannot exceed 100%"),
  }),
});

/**
 * Validation schema for getting drone by ID
 */
export const getDroneByIdSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
});

/**
 * Validation schema for loading medications onto drone
 */
export const loadDroneSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
  body: z.object({
    medicationIds: z
      .array(z.string().uuid("Invalid medication ID format"))
      .min(1, "At least one medication ID is required")
      .max(20, "Cannot load more than 20 medications at once"),
  }),
});

/**
 * Soft delete drone
 * Schema: Sets deletedAt timestamp
 */
export const deleteDroneSchema = z.object({
  params: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
});

/**
 * List all drones with pagination and filtering
 * Schema: Returns drones where deletedAt IS NULL
 */
export const listDronesSchema = z.object({
  query: z.object({
    state: z.nativeEnum(DroneState).optional(),
    minBattery: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : undefined)),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .pipe(z.number().min(1).default(1)),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 20))
      .pipe(z.number().min(1).max(100).default(20)),
  }),
});

// ===================== TYPE EXPORTS =====================

export type RegisterDroneInput = z.infer<typeof registerDroneSchema>["body"];
export type UpdateDroneInput = z.infer<typeof updateDroneSchema>["body"];
export type UpdateDroneStateInput = z.infer<
  typeof updateDroneStateSchema
>["body"];
export type UpdateDroneStateParams = z.infer<
  typeof updateDroneStateSchema
>["params"];
export type UpdateDroneBatteryInput = z.infer<typeof updateDroneBatterySchema>;
export type LoadDroneInput = z.infer<typeof loadDroneSchema>["body"];
export type GetDroneByIdInput = z.infer<typeof getDroneByIdSchema>;
export type GetDroneBatteryParams = z.infer<
  typeof getDroneBatterySchema
>["params"];
export type GetAvailableDronesQuery = z.infer<
  typeof getAvailableDronesSchema
>["query"];
export type GetDroneMedicationsParams = z.infer<
  typeof getDroneMedicationsSchema
>["params"];
export type DeleteDroneParams = z.infer<typeof deleteDroneSchema>["params"];
export type ListDronesQuery = z.infer<typeof listDronesSchema>["query"];
