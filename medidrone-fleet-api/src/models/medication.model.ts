// src/models/medication.model.ts

import { z } from "zod";

// ===================== MEDICATION SCHEMAS =====================

/**
 * Validation schema for registering a new medication
 * Per requirements:
 * - Name: letters, numbers, '-', '_' only
 * - Code: uppercase letters, numbers, '_' only
 * - Image: required (URL or base64)
 */
export const registerMedicationSchema = z.object({
  body: z.object({
    name: z
      .string({ required_error: "Medication name is required" })
      .min(1, "Name is required")
      .max(255, "Name cannot exceed 255 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Name can only contain letters, numbers, hyphens, and underscores"
      ),
    weight: z
      .string({ required_error: "Weight is required" })
      .or(z.number({ required_error: "Weight is required" }))
      .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
      .pipe(
        z
          .number({ required_error: "Weight is required" })
          .positive("Weight must be positive")
          .max(99999.99, "Weight cannot exceed 99999.99 grams")
          .refine((val) => Number(val.toFixed(2)) === val, {
            message: "Weight can have at most 2 decimal places",
          })
      ),
    code: z
      .string({ required_error: "Medication code is required" })
      .min(1, "Code is required")
      .max(100, "Code cannot exceed 100 characters")
      .regex(
        /^[A-Z0-9_]+$/,
        "Code can only contain uppercase letters, numbers, and underscores"
      ),
    image: z
      .string({ required_error: "Image is required" })
      .min(1, "Image is required")
      .refine(
        (val) => {
          // Allow placeholder from middleware
          if (val === "file_uploaded") return true;

          // Check if it's a valid URL or base64 string
          const isUrl = /^https?:\/\/.+/.test(val);
          const isBase64 = /^data:image\/(png|jpg|jpeg|gif|webp);base64,/.test(
            val
          );
          return isUrl || isBase64;
        },
        {
          message: "Image must be a valid URL or base64 encoded string",
        }
      ),
  }),
});

/**
 * Validation schema for updating medication details
 */
export const updateMedicationSchema = z.object({
  params: z.object({
    medicationId: z.string().uuid("Invalid medication ID format"),
  }),
  body: z.object({
    name: z
      .string()
      .max(255, "Name cannot exceed 255 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Name can only contain letters, numbers, hyphens, and underscores"
      )
      .optional(),
    weight: z
      .string()
      .or(z.number())
      .transform((val) => (typeof val === "string" ? parseFloat(val) : val))
      .pipe(
        z
          .number()
          .positive("Weight must be positive")
          .max(99999.99, "Weight cannot exceed 99999.99 grams")
          .refine((val) => Number(val.toFixed(2)) === val, {
            message: "Weight can have at most 2 decimal places",
          })
      )
      .optional(),
    image: z
      .string()
      .refine(
        (val) => {
          // Allow placeholder from middleware
          if (val === "file_uploaded") return true;

          const isUrl = /^https?:\/\/.+/.test(val);
          const isBase64 = /^data:image\/(png|jpg|jpeg|gif|webp);base64,/.test(
            val
          );
          return isUrl || isBase64;
        },
        {
          message: "Image must be a valid URL or base64 encoded string",
        }
      )
      .optional(),
  }),
});

/**
 * Validation schema for getting medication by ID
 */
export const getMedicationByIdSchema = z.object({
  params: z.object({
    medicationId: z.string().uuid("Invalid medication ID format"),
  }),
});

/**
 * Validation schema for getting medication by code
 */
export const getMedicationByCodeSchema = z.object({
  params: z.object({
    code: z
      .string()
      .min(1, "Code is required")
      .regex(/^[A-Z0-9_]+$/, "Invalid code format"),
  }),
});

/**
 * Soft delete medication
 * Schema: Sets deletedAt timestamp
 */
export const deleteMedicationSchema = z.object({
  params: z.object({
    medicationId: z.string().uuid("Invalid medication ID format"),
  }),
});

/**
 * List all medications with optional filtering
 * Schema: Returns medications where deletedAt IS NULL
 */
export const listMedicationsSchema = z.object({
  query: z.object({
    // Filter by availability (droneId IS NULL - not assigned to any drone)
    available: z
      .string()
      .optional()
      .transform((val) => (val ? val === "true" : undefined)),
    // Search by code (exact match)
    code: z.string().max(100).optional(),
    // Search by name (partial match - use LIKE in query)
    name: z.string().max(255).optional(),
    // Pagination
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

/**
 * Unload medication from drone
 * Schema: Sets droneId to NULL (medication becomes available)
 */
export const unloadMedicationSchema = z.object({
  params: z.object({
    medicationId: z.string().uuid("Invalid medication ID format"),
  }),
});

/**
 * Assign medication to drone (manual assignment - outside loading operation)
 * Schema: Updates droneId foreign key
 */
export const assignMedicationToDroneSchema = z.object({
  params: z.object({
    medicationId: z.string().uuid("Invalid medication ID format"),
  }),
  body: z.object({
    droneId: z.string().uuid("Invalid drone ID format"),
  }),
});

// ===================== TYPE EXPORTS =====================
export type RegisterMedicationInput = z.infer<
  typeof registerMedicationSchema
>["body"];
export type UpdateMedicationInput = z.infer<
  typeof updateMedicationSchema
>["body"];
export type GetMedicationByIdInput = z.infer<typeof getMedicationByIdSchema>;
export type GetMedicationByCodeInput = z.infer<
  typeof getMedicationByCodeSchema
>;
export type DeleteMedicationParams = z.infer<
  typeof deleteMedicationSchema
>["params"];
export type ListMedicationsQuery = z.infer<
  typeof listMedicationsSchema
>["query"];
export type UnloadMedicationParams = z.infer<
  typeof unloadMedicationSchema
>["params"];
export type AssignMedicationToDroneParams = z.infer<
  typeof assignMedicationToDroneSchema
>["params"];
export type AssignMedicationToDroneInput = z.infer<
  typeof assignMedicationToDroneSchema
>["body"];
