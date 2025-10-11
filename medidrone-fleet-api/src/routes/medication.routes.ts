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
 * @openapi
 * /api/medications:
 *   get:
 *     summary: List all medications with filtering and pagination
 *     description: |
 *       Retrieve a paginated list of medications with advanced filtering options.
 *
 *       **Query Filters:**
 *       - `available`: Filter by availability status (not assigned to drone)
 *       - `code`: Exact code match
 *       - `name`: Partial name search (case-insensitive)
 *       **Features:**
 *       - Pagination (page & limit)
 *       - Filter by availability (assigned to drone or not)
 *       - Search by exact code
 *       - Search by partial name (case-insensitive)
 *       - Includes drone information if assigned
 *       - Results ordered by creation date (newest first)
 *       - Excludes soft-deleted medications
 *
 *       **Use Cases:**
 *       - Inventory management
 *       - Available medication lookup
 *       - Delivery tracking
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/page'
 *       - $ref: '#/components/parameters/limit'
 *       - in: query
 *         name: available
 *         schema:
 *           type: boolean
 *           example: true
 *         description: |
 *           Filter by availability status:
 *           - `true`: Only unassigned medications (droneId is null)
 *           - `false`: Only assigned medications (droneId is not null)
 *           - Omit parameter: Return all medications
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *           maxLength: 100
 *           example: "ASP_500_MG"
 *         description: Search by exact medication code (e.g., "ASP_500_MG")
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *           maxLength: 255
 *           example: "aspirin"
 *         description: Search by partial name (case-insensitive, e.g., "aspirin")
 *     responses:
 *       200:
 *         description: Medications retrieved successfully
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
 *                   example: "Medications retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     medications:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Medication'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationResponse'
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/",
  validateRequest(listMedicationsSchema),
  MedicationController.listMedications
);

/**
 * @openapi
 * /api/medications:
 *   post:
 *     summary: Register a new medication
 *     description: |
 *       Add a new medication to the inventory with image upload support.
 *
 *       **Three Upload Methods:**
 *       1. **File Upload** (multipart/form-data): Upload actual image file
 *       2. **Image URL** (application/json): Provide existing image URL
 *       3. **Base64** (application/json): Provide base64-encoded image
 *
 *       **Validation Rules:**
 *       - `name`: Required, letters/numbers/hyphens/underscores only, max 255 chars
 *       - `weight`: Required, positive number, max 99999.99g, max 2 decimal places
 *       - `code`: Required, UPPERCASE letters/numbers/underscores only, max 100 chars, unique
 *       - `image`: Required (file, URL, or base64)
 *
 *       **Image Processing:**
 *       - Uploaded files sent to Cloudinary
 *       - Auto-optimization (format, quality, size)
 *       - Max dimensions: 1000x1000px
 *       - Allowed formats: JPEG, PNG, GIF, WebP
 *       - Max file size: 5MB
 *
 *       **Constraints:**
 *       - Code must be globally unique
 *       - Weight precision: 2 decimal places (pharmaceutical standard)
 *     tags: [Medications]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, weight, code]
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Aspirin-500mg"
 *               weight:
 *                 type: number
 *                 example: 50.25
 *               code:
 *                 type: string
 *                 example: "ASP_500_MG"
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (JPEG, JPG, PNG, GIF, WebP) - max 5MB
 *           encoding:
 *             image:
 *               contentType: image/jpeg, image/png, image/gif, image/webp
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterMedicationInput'
 *           examples:
 *             withURL:
 *               summary: With Image URL
 *               value:
 *                 name: "Paracetamol-1000mg"
 *                 weight: 75.5
 *                 code: "PARA_1000_MG"
 *                 image: "https://example.com/paracetamol.jpg"
 *             withBase64:
 *               summary: With Base64 Image
 *               value:
 *                 name: "Ibuprofen-200mg"
 *                 weight: 35.75
 *                 code: "IBU_200_MG"
 *                 image: "data:image/png;base64,iVBORw0KGgo..."
 *     responses:
 *       201:
 *         description: Medication registered successfully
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
 *                   example: "Medication registered successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *       400:
 *         description: Validation error or business rule violation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *             examples:
 *               invalidName:
 *                 summary: Invalid Name Format
 *                 value:
 *                   success: false
 *                   message: "Validation failed"
 *                   error:
 *                     - field: "body.name"
 *                       message: "Name can only contain letters, numbers, hyphens, and underscores"
 *                   statusCode: 400
 *               invalidCode:
 *                 summary: Invalid Code Format
 *                 value:
 *                   success: false
 *                   message: "Validation failed"
 *                   error:
 *                     - field: "body.code"
 *                       message: "Code can only contain uppercase letters, numbers, and underscores"
 *                   statusCode: 400
 *               weightPrecision:
 *                 summary: Too many decimal places
 *                 value:
 *                   success: false
 *                   message: Validation failed
 *                   error:
 *                     - field: body.weight
 *                       message: Weight can have at most 2 decimal places
 *                   statusCode: 400
 *               missingImage:
 *                 summary: Missing Image
 *                 value:
 *                   success: false
 *                   message: "Image is required — please upload a file or provide a URL/base64 string."
 *                   statusCode: 400
 *       409:
 *         description: Duplicate medication code
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "A record with this code already exists"
 *               error:
 *                 code: P2002
 *               statusCode: 400
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
  "/",
  upload.single("image"),
  validateImagePresence(false),
  validateRequest(registerMedicationSchema),
  MedicationController.registerMedication
);

/**
 * @openapi
 * /api/medications/code/{code}:
 *   get:
 *     summary: Get medication by code
 *     description: |
 *       Retrieve medication details using its unique code identifier.
 *
 *       **Features:**
 *       - Exact code match (case-sensitive)
 *       - Includes assigned drone information (if applicable)
 *       - Excludes soft-deleted medications
 *
 *       **Code Format:**
 *       - Must match: `It must be made up entirely of capital letters, numbers, and underscores, with no spaces or special characters`
 *       - Example: `ASP_500_MG`, `PARA_1000`, `IBU_200_MG`
 *
 *       **Note:** Must be placed before `/:medicationId` route to avoid conflicts
 *       **Use Cases:**
 *       - Barcode scanning
 *       - Quick lookup by medication code
 *       - Inventory verification
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationCode'
 *       - in: path
 *         name: code
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[A-Z0-9_]+$'
 *         description: Unique medication code (uppercase, numbers, underscores)
 *         example: "ASP_500_MG"
 *     responses:
 *       200:
 *         description: Medication retrieved successfully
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
 *                   example: "Medication retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         description: Invalid code format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/code/:code",
  validateRequest(getMedicationByCodeSchema),
  MedicationController.getMedicationByCode
);

/**
 * @openapi
 * /api/medications/{medicationId}:
 *   get:
 *     summary: Get medication by ID
 *     description: |
 *       Retrieve detailed information about a specific medication.
 *
 *       **Includes:**
 *       - All medication properties
 *       - Assigned drone details (if loaded)
 *       - Image URL (Cloudinary or original)
 *
 *       **Returns 404 if:**
 *       - Medication doesn't exist
 *       - Medication is soft-deleted
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationId'
 *     responses:
 *       200:
 *         description: Medication retrieved successfully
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
 *                   example: "Medication retrieved successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         description: Invalid UUID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get(
  "/:medicationId",
  validateRequest(getMedicationByIdSchema),
  MedicationController.getMedicationById
);

/**
 * @openapi
 * /api/medications/{medicationId}:
 *   put:
 *     summary: Update medication details
 *     description: |
 *       Update medication properties with optional image replacement.
 *
 *       **Updatable Fields:**
 *       - `name`: Medication name
 *       - `weight`: Weight in grams
 *       - `image`: New image (file, URL, or base64)
 *
 *       **Non-updatable:**
 *       - `code`: Immutable unique identifier
 *       - `droneId`: Use assign/unload endpoints
 *
 *       **Image Update Behavior:**
 *       - If new file uploaded: Old Cloudinary image deleted automatically
 *       - If URL/base64 provided: Replaces existing image reference
 *       - If omitted: Image remains unchanged
 *
 *       **Validation:**
 *       - All fields optional (partial update)
 *       - Same constraints as registration
 *       - All validation rules apply to updated values
 *
 *       **Automatic Cleanup:**
 *       - Old Cloudinary images deleted to prevent storage bloat
 *       - External URLs not affected
 *       **Image Update Options:**
 *       1. Upload new file (multipart/form-data)
 *       2. Provide new URL (application/json)
 *       3. Provide new base64 string (application/json)
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationId'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               weight:
 *                 type: number
 *               image:
 *                 type: string
 *                 format: binary
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMedicationInput'
 *           examples:
 *             updateName:
 *               summary: Update Name Only
 *               value:
 *                 name: "Aspirin-Extended-Release"
 *             updateWeight:
 *               summary: Update Weight Only
 *               value:
 *                 weight: 55.75
 *             updateImage:
 *               summary: Update image URL
 *               value:
 *                 image: https://example.com/new-image.jpg
 *             updateMultiple:
 *               summary: Update Multiple Fields
 *               value:
 *                 name: "Aspirin-500mg-Coated"
 *                 weight: 52.5
 *                 image: "https://example.com/new-image.jpg"
 *     responses:
 *       200:
 *         description: Medication updated successfully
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
 *                   example: "Medication updated successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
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
router.put(
  "/:medicationId",
  upload.single("image"),
  validateImagePresence(false),
  validateRequest(updateMedicationSchema),
  MedicationController.updateMedication
);

/**
 * @openapi
 * /api/medications/{medicationId}:
 *   delete:
 *     summary: Soft delete a medication
 *     description: |
 *       Performs a soft delete by setting the deletedAt timestamp.
 *       **Actions Performed:**
 *       1. Sets deletedAt timestamp in database
 *       2. Deletes associated Cloudinary image (if applicable)
 *
 *       **Soft Delete Benefits:**
 *       - Regulatory compliance (audit trail)
 *       - Data recovery capability
 *       - Maintains referential integrity
 *       - Medication remains in database
 *       - Excluded from queries
 *
 *       **Image Cleanup:**
 *       - Cloudinary images: Deleted from cloud storage
 *       - External URLs: Not affected
 *       - Base64: No action needed
 *
 *       **Use Cases:**
 *       - Medication recall
 *       - Expiration
 *       - Regulatory compliance
 *       - Audit trail maintenance
 *
 *       **Recovery:**
 *       - Data retained for recovery/audit
 *       - Image recovery depends on backup strategy
 *       **Note:** Medication is excluded from all future queries
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationId'
 *     responses:
 *       200:
 *         description: Medication deleted successfully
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
 *                   example: Medication deleted successfully
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *       400:
 *         description: Invalid UUID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete(
  "/:medicationId",
  validateRequest(deleteMedicationSchema),
  MedicationController.deleteMedication
);

/**
 * @openapi
 * /api/medications/{medicationId}/unload:
 *   patch:
 *     summary: Unload medication from drone
 *     description: |
 *       Removes medication assignment from drone (sets droneId to null).
 *       **Use Cases:**
 *       - After successful delivery
 *       - Cancelling a delivery
 *       - Reassigning medication to different drone
 *
 *       **Validation:**
 *       - Medication must exist
 *       - Medication must be currently assigned to a drone
 *
 *       **Result:** Medication becomes available for new assignments
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationId'
 *     responses:
 *       200:
 *         description: Medication unloaded from drone successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
 *                 statusCode:
 *                   type: integer
 *       400:
 *         description: Medication not loaded on any drone
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Medication is not loaded on any drone
 *               error: null
 *               statusCode: 400
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch(
  "/:medicationId/unload",
  validateRequest(unloadMedicationSchema),
  MedicationController.unloadMedication
);

/**
 * @openapi
 * /api/medications/{medicationId}/assign:
 *   patch:
 *     summary: Assign medication to drone
 *     description: |
 *       Manually assigns a medication to a specific drone.
 *       **Business Rules (Enforced):**
 *       1. Medication must exist and not be deleted
 *       2. Medication must not be already assigned to a drone
 *       3. Drone must exist and not be deleted
 *       4. Adding medication weight must not exceed drone's weightLimit
 *
 *       **Weight Validation:**
 *       - Current drone load + new medication weight <= drone weightLimit
 *       - Error if capacity exceeded with detailed message
 *
 *       **Use Cases:**
 *       - Manual medication assignment
 *       - Pre-loading medications before state change
 *       - Administrative corrections
 *
 *       **Note:** This is different from `/api/drones/:droneId/load` which handles batch loading and state transitions
 *     tags: [Medications]
 *     parameters:
 *       - $ref: '#/components/parameters/medicationId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [droneId]
 *             properties:
 *               droneId:
 *                 type: string
 *                 format: uuid
 *                 description: UUID of the drone to assign medication to
 *                 example: f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454
 *     responses:
 *       200:
 *         description: Medication assigned to drone successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Medication'
 *                 statusCode:
 *                   type: integer
 *       400:
 *         description: Business rule violation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               alreadyAssigned:
 *                 summary: Medication already assigned
 *                 value:
 *                   success: false
 *                   message: Medication is already assigned to a drone
 *                   error: null
 *                   statusCode: 400
 *               weightExceeded:
 *                 summary: Weight capacity exceeded
 *                 value:
 *                   success: false
 *                   message: "Adding this medication would exceed drone capacity. Current: 450g, Medication: 75.5g, Limit: 500g"
 *                   error: null
 *                   statusCode: 400
 *               droneNotFound:
 *                 summary: Drone not found
 *                 value:
 *                   success: false
 *                   message: Drone not found
 *                   error: null
 *                   statusCode: 400
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch(
  "/:medicationId/assign",
  validateRequest(assignMedicationToDroneSchema),
  MedicationController.assignMedicationToDrone
);

export default router;
