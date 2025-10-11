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

// /**
//  * @openapi
//  * /api/drones/available:
//  *   get:
//  *     summary: Get available drones for loading
//  *     description: |
//  *       Retrieves drones that are available for loading medications.
//  *       **Availability Criteria:**
//  *       - Battery capacity >= minBattery (default 25%)
//  *       - State must be IDLE or LOADING
//  *       - Not soft-deleted (deletedAt is null)
//  *
//  *       **Business Rules:**
//  *       - Drones with battery < 25% cannot be loaded for safety
//  *       - Results ordered by battery capacity (highest first)
//  *     tags: [Drones]
//  *     parameters:
//  *       - name: minBattery
//  *         in: query
//  *         description: Minimum battery level required (default 25%)
//  *         schema:
//  *           type: integer
//  *           minimum: 0
//  *           maximum: 100
//  *           default: 25
//  *         example: 50
//  *       - name: state
//  *         in: query
//  *         description: Filter by specific drone state
//  *         schema:
//  *           $ref: '#/components/schemas/DroneState'
//  *         example: IDLE
//  *     responses:
//  *       200:
//  *         description: Available drones retrieved successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Available drones retrieved successfully
//  *                 data:
//  *                   type: object
//  *                   properties:
//  *                     drones:
//  *                       type: array
//  *                       items:
//  *                         $ref: '#/components/schemas/Drone'
//  *                     count:
//  *                       type: integer
//  *                       description: Total count of available drones
//  *                       example: 3
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         $ref: '#/components/responses/ValidationError'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.get(
  "/available",
  validateRequest(getAvailableDronesSchema),
  DroneController.getAvailableDrones
);

// /**
//  * @openapi
//  * /api/drones:
//  *   get:
//  *     summary: List all drones with pagination and filtering
//  *     description: |
//  *       Retrieves paginated list of drones with optional filtering.
//  *       **Features:**
//  *       - Pagination support (page, limit)
//  *       - Filter by state
//  *       - Filter by minimum battery level
//  *       - Excludes soft-deleted drones
//  *       - Includes associated medications
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/page'
//  *       - $ref: '#/components/parameters/limit'
//  *       - name: state
//  *         in: query
//  *         description: Filter by drone state
//  *         schema:
//  *           $ref: '#/components/schemas/DroneState'
//  *       - name: minBattery
//  *         in: query
//  *         description: Filter by minimum battery level
//  *         schema:
//  *           type: integer
//  *           minimum: 0
//  *           maximum: 100
//  *     responses:
//  *       200:
//  *         description: Drones retrieved successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Drones retrieved successfully
//  *                 data:
//  *                   type: object
//  *                   properties:
//  *                     drones:
//  *                       type: array
//  *                       items:
//  *                         $ref: '#/components/schemas/Drone'
//  *                     pagination:
//  *                       $ref: '#/components/schemas/PaginationResponse'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         $ref: '#/components/responses/ValidationError'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.get("/", validateRequest(listDronesSchema), DroneController.listDrones);

// /**
//  * @openapi
//  * /api/drones:
//  *   post:
//  *     summary: Register a new drone
//  *     description: |
//  *       Registers a new drone in the fleet.
//  *       **Validation Rules:**
//  *       - weightLimit: 0.1 - 500.0 grams (max 1 decimal place)
//  *       - batteryCapacity: 0 - 100% (integer)
//  *       - serialNumber: Auto-generated CUID if not provided
//  *       - state: Defaults to IDLE
//  *
//  *       **Constraints:**
//  *       - Serial number must be unique
//  *       - Model must be valid enum value
//  *       - Weight limit cannot exceed 500g (industry standard)
//  *       - Battery must be 0-100% integer
//  *     tags: [Drones]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/RegisterDroneInput'
//  *           examples:
//  *             heavyweight:
//  *               summary: Heavyweight Drone
//  *               value:
//  *                 model: Heavyweight
//  *                 weightLimit: 500.0
//  *                 batteryCapacity: 100
//  *             lightweight:
//  *               summary: Lightweight Drone
//  *               value:
//  *                 model: Lightweight
//  *                 weightLimit: 125.5
//  *                 batteryCapacity: 85
//  *                 state: IDLE
//  *     responses:
//  *       201:
//  *         description: Drone registered successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Drone registered successfully
//  *                 data:
//  *                   $ref: '#/components/schemas/Drone'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 201
//  *       400:
//  *         $ref: '#/components/responses/ValidationError'
//  *       409:
//  *         description: Serial number already exists
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/ErrorResponse'
//  *             example:
//  *               success: false
//  *               message: A record with this serialNumber already exists
//  *               error:
//  *                 code: P2002
//  *               statusCode: 400
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.post(
  "/",
  validateRequest(registerDroneSchema),
  DroneController.registerDrone
);

// /**
//  * @openapi
//  * /api/drones/{droneId}:
//  *   get:
//  *     summary: Get drone by ID
//  *     description: |
//  *       Retrieves detailed information about a specific drone.
//  *       **Includes:**
//  *       - All drone properties
//  *       - Associated medications (excluding soft-deleted)
//  *       **Returns 404 if:**
//  *       - Drone doesn't exist
//  *       - Drone is soft-deleted
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/droneId'
//  *     responses:
//  *       200:
//  *         description: Drone retrieved successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Drone retrieved successfully
//  *                 data:
//  *                   $ref: '#/components/schemas/Drone'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         description: Invalid UUID format
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/ValidationError'
//  *       404:
//  *         $ref: '#/components/responses/NotFound'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.get(
  "/:droneId",
  validateRequest(getDroneByIdSchema),
  DroneController.getDroneById
);

// /**
//  * @openapi
//  * /api/drones/{droneId}:
//  *   put:
//  *     summary: Update drone details
//  *     description: |
//  *       Updates one or more drone properties.
//  *       **Updatable Fields:**
//  *       - `model`: Drone category
//  *       - `weightLimit`: Payload capacity (0.1-500g)
//  *       - `batteryCapacity`: Battery level (0-100%)
//  *       - `state`: Operational state
//  *       **Non-updatable:**
//  *       - `serialNumber`: Immutable unique identifier
//  *       - `id`: System-generated UUID
//  *       **Validation:**
//  *       - All fields optional (partial update)
//  *       - Same constraints as registration
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/droneId'
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             $ref: '#/components/schemas/UpdateDroneInput'
//  *           examples:
//  *             updateBattery:
//  *               summary: Update battery only
//  *               value:
//  *                 batteryCapacity: 75
//  *             updateModel:
//  *               summary: Update model and weight
//  *               value:
//  *                 model: Cruiserweight
//  *                 weightLimit: 375.0
//  *             fullUpdate:
//  *               summary: Update all fields
//  *               value:
//  *                 model: Middleweight
//  *                 weightLimit: 300.0
//  *                 batteryCapacity: 85
//  *                 state: LOADING
//  *     responses:
//  *       200:
//  *         description: Drone updated successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Drone updated successfully
//  *                 data:
//  *                   $ref: '#/components/schemas/Drone'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         $ref: '#/components/responses/ValidationError'
//  *       404:
//  *         $ref: '#/components/responses/NotFound'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.put(
  "/:droneId",
  validateRequest(updateDroneSchema),
  DroneController.updateDrone
);

// /**
//  * @openapi
//  * /api/drones/{droneId}:
//  *   delete:
//  *     summary: Soft delete a drone
//  *     description: |
//  *       Performs a soft delete by setting the deletedAt timestamp.
//  *       **Soft Delete Benefits:**
//  *       - Audit trail preservation
//  *       - Data recovery capability
//  *       - Regulatory compliance
//  *       - Drone retirement
//  *       - Decommissioning
//  *
//  *       **Behavior:**
//  *       - Sets `deletedAt` timestamp
//  *       - Drone remains in database
//  *       **Note:** Drone is excluded from all future queries but data remains in database
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/droneId'
//  *     responses:
//  *       200:
//  *         description: Drone deleted successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: Drone deleted successfully
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         description: Invalid UUID
//  *         content:
//  *           application/json:
//  *             schema:
//  *               $ref: '#/components/schemas/ValidationError'
//  *       404:
//  *         $ref: '#/components/responses/NotFound'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.delete(
  "/:droneId",
  validateRequest(deleteDroneSchema),
  DroneController.deleteDrone
);

// /**
//  * @openapi
//  * /api/drones/{droneId}/state:
//  *   patch:
//  *     summary: Update drone state
//  *     description: |
//  *       Change the operational state of a drone.
//  *       **State Machine Flow:**
//  *       ```
//  *       IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
//  *       ```
//  *
//  *       **States:**
//  *       - `IDLE`: Ready for loading
//  *       - `LOADING`: Currently being loaded
//  *       - `LOADED`: Fully loaded, ready for delivery
//  *       - `DELIVERING`: In transit
//  *       - `DELIVERED`: Medications delivered
//  *       - `RETURNING`: Returning to base
//  *       **Valid Transitions:**
//  *       - From IDLE: can go to LOADING
//  *       - From LOADING: can go to LOADED
//  *       - From LOADED: can go to DELIVERING
//  *       - From DELIVERING: can go to DELIVERED
//  *       - From DELIVERED: can go to RETURNING
//  *       - From RETURNING: can go to IDLE
//  *
//  *       **Note:** Application doesn't enforce transition rules - implement in business logic if needed
//  *       **Business Logic:**
//  *       - Loading operation auto-transitions LOADING → LOADED
//  *       - Manual state changes allowed for workflow management
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/droneId'
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required: [state]
//  *             properties:
//  *               state:
//  *                 $ref: '#/components/schemas/DroneState'
//  *           examples:
//  *             startLoading:
//  *               summary: Start Loading
//  *               value:
//  *                 state: "LOADING"
//  *             startDelivery:
//  *               summary: Start Delivery
//  *               value:
//  *                 state: "DELIVERING"
//  *     responses:
//  *       200:
//  *         description: Drone state updated successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: "Drone state updated successfully"
//  *                 data:
//  *                   $ref: '#/components/schemas/Drone'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         $ref: '#/components/responses/BadRequest'
//  *       404:
//  *         $ref: '#/components/responses/NotFound'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.patch(
  "/:droneId/state",
  validateRequest(updateDroneStateSchema),
  DroneController.updateDroneState
);

// /**
//  * @openapi
//  * /api/drones/{droneId}/battery:
//  *   patch:
//  *     summary: Update drone battery capacity
//  *     description: |
//  *       Update the battery level of a drone.
//  *       **Validation:**
//  *       - Must be integer (0-100)
//  *       - Represents percentage
//  *       **Use Cases:**
//  *       - Battery monitoring
//  *       - Charging updates
//  *       - System telemetry
//  *
//  *       **Business Rule:**
//  *       - Battery < 25% = Cannot load medications
//  *     tags: [Drones]
//  *     parameters:
//  *       - $ref: '#/components/parameters/droneId'
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required: [batteryCapacity]
//  *             properties:
//  *               batteryCapacity:
//  *                 type: integer
//  *                 minimum: 0
//  *                 maximum: 100
//  *                 description: Battery level percentage
//  *           examples:
//  *             fullCharge:
//  *               summary: Fully Charged
//  *               value:
//  *                 batteryCapacity: 100
//  *             lowBattery:
//  *               summary: Low Battery
//  *               value:
//  *                 batteryCapacity: 15
//  *     responses:
//  *       200:
//  *         description: Drone battery updated successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: "Drone battery updated successfully"
//  *                 data:
//  *                   $ref: '#/components/schemas/Drone'
//  *                 statusCode:
//  *                   type: integer
//  *                   example: 200
//  *       400:
//  *         $ref: '#/components/responses/BadRequest'
//  *       404:
//  *         $ref: '#/components/responses/NotFound'
//  *       500:
//  *         $ref: '#/components/responses/ServerError'
//  */
router.patch(
  "/:droneId/battery",
  validateRequest(updateDroneBatterySchema),
  DroneController.updateDroneBattery
);

/**
 * @openapi
 * /api/drones/{droneId}/battery:
 *   get:
 *     summary: Get drone battery level
 *     description: |
 *       Check the current battery level of a specific drone.
 *
 *       **Returns:**
 *       - Drone ID
 *       - Serial number
 *       - Current battery capacity (percentage)
 *
 *       **Use Cases:**
 *       - Pre-flight checks
 *       - Battery monitoring dashboards
 *       - Load eligibility validation
 *     tags: [Drones]
 *     parameters:
 *       - $ref: '#/components/parameters/droneId'
 *     responses:
 *       200:
 *         description: Drone battery level retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Drone battery level retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     serialNumber:
 *                       type: string
 *                     batteryCapacity:
 *                       type: integer
 *                       example: 85
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/:droneId/battery",
  validateRequest(getDroneBatterySchema),
  DroneController.getDroneBattery
);

/**
 * @openapi
 * /api/drones/{droneId}/medications:
 *   get:
 *     summary: Get medications loaded on a drone
 *     description: |
 *       Retrieve all medications currently assigned to a specific drone.
 *
 *       **Returns:**
 *       - Array of medications
 *       - Count of medications
 *
 *       **Filters:**
 *       - Only non-deleted medications
 *       - Only medications with droneId matching the specified drone
 *
 *       **Use Cases:**
 *       - Delivery manifest
 *       - Load verification
 *       - Weight calculation
 *     tags: [Drones]
 *     parameters:
 *       - $ref: '#/components/parameters/droneId'
 *     responses:
 *       200:
 *         description: Drone medications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Drone medications retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     medications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Medication'
 *                     count:
 *                       type: integer
 *                       description: Number of medications loaded
 *                       example: 3
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/:droneId/medications",
  validateRequest(getDroneMedicationsSchema),
  DroneController.getDroneMedications
);

/**
 * @openapi
 * /api/drones/{droneId}/load:
 *   post:
 *     summary: Load medications onto a drone
 *     description: |
 *       Load multiple medications onto a drone with automated validation.
 *
 *       **Business Rules (Enforced):**
 *       1. **Battery Check**: Drone battery must be ≥ 25%
 *       2. **State Check**: Drone must be in IDLE or LOADING state
 *       3. **Weight Check**: Total weight (current + new) ≤ drone's weight limit
 *       4. **Availability Check**: Medications must not be assigned to another drone
 *       5. **Existence Check**: All medication IDs must exist and not be deleted
 *
 *       **Automatic Actions:**
 *       - Assigns all medications to the drone (updates droneId)
 *       - Changes drone state to LOADED
 *       - Uses database transaction (all-or-nothing)
 *
 *       **Constraints:**
 *       - Minimum 1 medication
 *       - Maximum 20 medications per load
 *
 *       **Error Scenarios:**
 *       - Battery < 25%: "Drone battery level is below 25%. Cannot load medications."
 *       - Wrong state: "Drone cannot be loaded in {state} state. Must be IDLE or LOADING."
 *       - Weight exceeded: "Total weight ({total}g) exceeds drone capacity ({limit}g)"
 *       - Already assigned: "Medications already assigned to drones: {codes}"
 *     tags: [Drones]
 *     parameters:
 *       - $ref: '#/components/parameters/droneId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoadDroneInput'
 *           examples:
 *             singleMedication:
 *               summary: Load Single Medication
 *               value:
 *                 medicationIds:
 *                   - "550e8400-e29b-41d4-a716-446655440001"
 *             multipleMedications:
 *               summary: Load Multiple Medications
 *               value:
 *                 medicationIds:
 *                   - "550e8400-e29b-41d4-a716-446655440001"
 *                   - "550e8400-e29b-41d4-a716-446655440002"
 *                   - "550e8400-e29b-41d4-a716-446655440003"
 *     responses:
 *       200:
 *         description: Medications loaded onto drone successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Medications loaded onto drone successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Drone'
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         description: Business rule violation or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               lowBattery:
 *                 summary: Battery Too Low
 *                 value:
 *                   success: false
 *                   message: "Drone battery level is below 25%. Cannot load medications."
 *                   statusCode: 400
 *               weightExceeded:
 *                 summary: Weight Limit Exceeded
 *                 value:
 *                   success: false
 *                   message: "Total weight (550g) exceeds drone capacity (500g)"
 *                   statusCode: 400
 *               wrongState:
 *                 summary: Invalid State
 *                 value:
 *                   success: false
 *                   message: "Drone cannot be loaded in DELIVERING state. Must be IDLE or LOADING."
 *                   statusCode: 400
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
  "/:droneId/load",
  validateRequest(loadDroneSchema),
  DroneController.loadDrone
);

export default router;
