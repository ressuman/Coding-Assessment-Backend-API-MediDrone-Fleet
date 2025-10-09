// src/services/medication.service.ts

import { Prisma } from "@prisma/client";
import prisma from "../config/prisma.client.js";
import {
  ListMedicationsQuery,
  RegisterMedicationInput,
  UpdateMedicationInput,
} from "../models/medication.model.js";
import { CloudinaryService } from "./cloudinary.service.js";

export class MedicationService {
  /**
   * Register a new medication
   */
  static async registerMedication(
    data: RegisterMedicationInput,
    imageBuffer?: Buffer
  ) {
    let imageUrl = data.image;

    // If file uploaded, upload to Cloudinary
    if (imageBuffer) {
      imageUrl = await CloudinaryService.uploadImage(
        imageBuffer,
        "backend-api-medidrone-fleet/medication-images"
      );
    }

    const medication = await prisma.medication.create({
      data: {
        name: data.name,
        weight: data.weight,
        code: data.code,
        image: data.image,
      },
    });

    return medication;
  }

  /**
   * Get medication by ID (excluding soft-deleted)
   */
  static async getMedicationById(medicationId: string) {
    const medication = await prisma.medication.findFirst({
      where: {
        id: medicationId,
        deletedAt: null,
      },
      include: {
        drone: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    return medication;
  }

  /**
   * Get medication by code (excluding soft-deleted)
   */
  static async getMedicationByCode(code: string) {
    const medication = await prisma.medication.findFirst({
      where: {
        code,
        deletedAt: null,
      },
      include: {
        drone: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    return medication;
  }

  /**
   * Update medication details
   * Note: Code cannot be updated (unique identifier)
   */
  static async updateMedication(
    medicationId: string,
    data: UpdateMedicationInput,
    imageBuffer?: Buffer
  ) {
    let imageUrl = data.image;

    // If new image file uploaded, handle upload + cleanup
    if (imageBuffer) {
      // Fetch existing medication (only when needed)
      const existingMedication = await prisma.medication.findUnique({
        where: { id: medicationId },
        select: { image: true },
      });

      // Upload new image to Cloudinary
      imageUrl = await CloudinaryService.uploadImage(
        imageBuffer,
        "backend-api-medidrone-fleet/medication-images"
      );

      // Delete old Cloudinary image (if applicable)
      if (
        existingMedication?.image &&
        CloudinaryService.isCloudinaryUrl(existingMedication.image)
      ) {
        await CloudinaryService.deleteImage(existingMedication.image);
      }
    }

    const medication = await prisma.medication.update({
      where: {
        id: medicationId,
        deletedAt: null,
      },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.weight !== undefined && { weight: data.weight }),
        // ...(data.image && { image: data.image }),
        ...(imageUrl && { image: imageUrl }),
      },
      include: {
        drone: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    return medication;
  }

  /**
   * List medications with filtering and pagination
   */
  static async listMedications(query: ListMedicationsQuery) {
    const { available, code, name, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    // const where: Prisma.MedicationWhereInput = {
    //   deletedAt: null,
    //   ...(available !== undefined && {
    //     droneId: available ? null : { not: null },
    //   }),
    //   ...(code && { code }),
    //   ...(name && {
    //     name: {
    //       contains: name,
    //       mode: "insensitive",
    //     },
    //   }),
    // };

    const where: Prisma.MedicationWhereInput = {
      deletedAt: null,
    };

    // Filter by whether medication is available (not assigned to a drone)
    if (available !== undefined) {
      where.droneId = available ? null : { not: null };
    }

    // Filter by exact code
    if (code) {
      where.code = code;
    }

    // Filter by partial, case-insensitive name
    if (name) {
      where.name = {
        contains: name,
        mode: "insensitive",
      };
    }

    const [medications, total] = await Promise.all([
      prisma.medication.findMany({
        where,
        include: {
          drone: {
            where: {
              deletedAt: null,
            },
            select: {
              id: true,
              serialNumber: true,
              model: true,
              state: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.medication.count({ where }),
    ]);

    return {
      medications,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Unload medication from drone (set droneId to null)
   */
  static async unloadMedication(medicationId: string) {
    const medication = await prisma.medication.findFirst({
      where: {
        id: medicationId,
        deletedAt: null,
      },
    });

    if (!medication) {
      throw new Error("Medication not found");
    }

    if (!medication.droneId) {
      throw new Error("Medication is not loaded on any drone");
    }

    const updated = await prisma.medication.update({
      where: {
        id: medicationId,
      },
      data: {
        droneId: null,
        updatedAt: new Date(),
      },
      include: {
        drone: true,
      },
    });

    return updated;
  }

  /**
   * Assign medication to drone (manual assignment)
   */
  static async assignMedicationToDrone(medicationId: string, droneId: string) {
    // Check if medication exists and is not deleted
    const medication = await prisma.medication.findFirst({
      where: {
        id: medicationId,
        deletedAt: null,
      },
    });

    if (!medication) {
      throw new Error("Medication not found");
    }

    if (medication.droneId) {
      throw new Error("Medication is already assigned to a drone");
    }

    // Check if drone exists and is not deleted
    const drone = await prisma.drone.findFirst({
      where: {
        id: droneId,
        deletedAt: null,
      },
      include: {
        medications: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    if (!drone) {
      throw new Error("Drone not found");
    }

    // Check weight capacity
    const currentWeight = drone.medications.reduce(
      (sum, med) => sum + Number(med.weight),
      0
    );
    const newWeight = currentWeight + Number(medication.weight);

    if (newWeight > Number(drone.weightLimit)) {
      throw new Error(
        `Adding this medication would exceed drone capacity. Current: ${currentWeight}g, Medication: ${medication.weight}g, Limit: ${drone.weightLimit}g`
      );
    }

    // Assign medication to drone
    const updated = await prisma.medication.update({
      where: {
        id: medicationId,
      },
      data: {
        droneId,
        updatedAt: new Date(),
      },
      include: {
        drone: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    return updated;
  }

  /**
   * Soft delete a medication
   */
  static async deleteMedication(medicationId: string) {
    // Fetch medication once to access its image
    const medication = await prisma.medication.findUnique({
      where: { id: medicationId },
      select: { image: true },
    });

    if (!medication) {
      throw new Error("Medication not found");
    }

    // Soft delete medication
    const deletedMedication = await prisma.medication.update({
      where: { id: medicationId },
      data: {
        deletedAt: new Date(),
      },
    });

    // Delete image from Cloudinary if applicable
    if (
      medication.image &&
      CloudinaryService.isCloudinaryUrl(medication.image)
    ) {
      await CloudinaryService.deleteImage(medication.image);
    }

    return deletedMedication;
  }

  /**
   * Check if medication exists and is not deleted
   */
  static async exists(medicationId: string): Promise<boolean> {
    const count = await prisma.medication.count({
      where: {
        id: medicationId,
        deletedAt: null,
      },
    });
    return count > 0;
  }

  /**
   * Check if medication code is unique (excluding soft-deleted)
   */
  static async isCodeUnique(code: string): Promise<boolean> {
    const count = await prisma.medication.count({
      where: {
        code,
        deletedAt: null,
      },
    });
    return count === 0;
  }
}
