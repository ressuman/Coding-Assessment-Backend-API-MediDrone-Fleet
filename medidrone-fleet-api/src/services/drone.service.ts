// src/services/drone.service.ts

import { DroneState, Prisma } from "@prisma/client";
import prisma from "../config/prisma.client.js";
import {
  GetAvailableDronesQuery,
  ListDronesQuery,
  LoadDroneInput,
  RegisterDroneInput,
  UpdateDroneInput,
} from "../models/drone.model.js";

export class DroneService {
  /**
   * Register a new drone in the fleet
   */
  static async registerDrone(data: RegisterDroneInput) {
    const drone = await prisma.drone.create({
      data: {
        serialNumber: data.serialNumber,
        model: data.model,
        weightLimit: data.weightLimit,
        batteryCapacity: data.batteryCapacity ?? 100,
        state: data.state ?? DroneState.IDLE,
      },
      include: {
        medications: true,
      },
    });

    return drone;
  }

  /**
   * Get drone by ID (excluding soft-deleted)
   */
  static async getDroneById(droneId: string) {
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

    return drone;
  }

  /**
   * Update drone details
   */
  static async updateDrone(droneId: string, data: UpdateDroneInput) {
    const drone = await prisma.drone.update({
      where: {
        id: droneId,
      },
      data: {
        ...(data.model && { model: data.model }),
        ...(data.weightLimit !== undefined && {
          weightLimit: data.weightLimit,
        }),
        ...(data.batteryCapacity !== undefined && {
          batteryCapacity: data.batteryCapacity,
        }),
        ...(data.state && { state: data.state }),
      },
      include: {
        medications: {
          where: {
            deletedAt: null,
          },
        },
      },
    });

    return drone;
  }

  /**
   * Update drone state (state machine transitions)
   */
  static async updateDroneState(droneId: string, state: DroneState) {
    const drone = await prisma.drone.update({
      where: {
        id: droneId,
      },
      data: {
        state,
      },
    });

    return drone;
  }

  /**
   * Update drone battery capacity
   */
  static async updateDroneBattery(droneId: string, batteryCapacity: number) {
    const drone = await prisma.drone.update({
      where: {
        id: droneId,
      },
      data: {
        batteryCapacity,
      },
    });

    return drone;
  }

  /**
   * Get drone battery level
   */
  static async getDroneBattery(droneId: string) {
    const drone = await prisma.drone.findFirst({
      where: {
        id: droneId,
        deletedAt: null,
      },
      select: {
        id: true,
        serialNumber: true,
        batteryCapacity: true,
      },
    });

    return drone;
  }

  /**
   * Get medications loaded on a drone
   */
  static async getDroneMedications(droneId: string) {
    const medications = await prisma.medication.findMany({
      where: {
        droneId,
        deletedAt: null,
      },
    });

    return medications;
  }

  /**
   * Get available drones for loading
   * Criteria: battery >= minBattery%, state = IDLE or LOADING, not deleted
   */
  static async getAvailableDrones(query: GetAvailableDronesQuery) {
    const drones = await prisma.drone.findMany({
      where: {
        batteryCapacity: {
          gte: query.minBattery ?? 25,
        },
        state: query.state ?? {
          in: [DroneState.IDLE, DroneState.LOADING],
        },
        deletedAt: null,
      },
      include: {
        medications: {
          where: {
            deletedAt: null,
          },
        },
      },
      orderBy: {
        batteryCapacity: "desc",
      },
    });

    return drones;
  }

  /**
   * Load medications onto a drone
   * Business rules:
   * 1. Drone battery >= 25%
   * 2. Drone state must be LOADING
   * 3. Total medication weight <= drone weight limit
   * 4. After successful loading, state changes to LOADED
   */
  static async loadDrone(droneId: string, data: LoadDroneInput) {
    // Get drone with current medications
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

    // Check battery level
    if (drone.batteryCapacity < 25) {
      throw new Error(
        `Drone battery too low (${drone.batteryCapacity}%). Minimum 25% required for loading. Drone battery level is below 25%. Cannot load medications.`
      );
    }

    // Check drone state
    if (
      ![DroneState.IDLE.valueOf(), DroneState.LOADING.valueOf()].includes(
        drone.state.valueOf()
      )
    ) {
      throw new Error(
        `Drone cannot be loaded in ${drone.state} state. Must be IDLE or LOADING.`
      );
    }

    // Get medications to load
    const medicationsToLoad = await prisma.medication.findMany({
      where: {
        id: {
          in: data.medicationIds,
        },
        deletedAt: null,
      },
    });

    if (medicationsToLoad.length !== data.medicationIds.length) {
      throw new Error("Some medications not found or already deleted");
    }

    // Check if medications are already assigned
    const assignedMeds = medicationsToLoad.filter(
      (med) => med.droneId !== null
    );
    if (assignedMeds.length > 0) {
      throw new Error(
        `Medications already assigned to drones: ${assignedMeds
          .map((m) => m.code)
          .join(", ")}`
      );
    }

    // Calculate total weight
    const currentWeight = drone.medications.reduce(
      (sum, med) => sum + Number(med.weight),
      0
    );
    const newWeight = medicationsToLoad.reduce(
      (sum, med) => sum + Number(med.weight),
      0
    );
    const totalWeight = currentWeight + newWeight;

    // Validate weight limit
    if (totalWeight > Number(drone.weightLimit)) {
      throw new Error(
        `Total weight (${totalWeight}g) exceeds drone capacity (${drone.weightLimit}g)`
      );
    }

    // Load medications and update drone state
    const updatedDrone = await prisma.$transaction(async (tx) => {
      // Assign medications to drone
      await tx.medication.updateMany({
        where: {
          id: {
            in: data.medicationIds,
          },
        },
        data: {
          droneId,
          updatedAt: new Date(),
        },
      });

      // Update drone state to LOADED
      const updated = await tx.drone.update({
        where: {
          id: droneId,
        },
        data: {
          state: DroneState.LOADED,
          updatedAt: new Date(),
        },
        include: {
          medications: {
            where: {
              deletedAt: null,
            },
          },
        },
      });

      return updated;
    });

    return updatedDrone;
  }

  /**
   * List all drones with pagination and filtering
   */
  static async listDrones(query: ListDronesQuery) {
    const { state, minBattery, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.DroneWhereInput = {
      deletedAt: null,
      ...(state && { state }),
      ...(minBattery !== undefined && {
        batteryCapacity: { gte: minBattery },
      }),
    };

    const [drones, total] = await Promise.all([
      prisma.drone.findMany({
        where,
        include: {
          medications: {
            where: {
              deletedAt: null,
            },
          },
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.drone.count({ where }),
    ]);

    return {
      drones,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Soft delete a drone
   */
  static async deleteDrone(droneId: string) {
    const drone = await prisma.drone.update({
      where: {
        id: droneId,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    return drone;
  }

  /**
   * Check if drone exists and is not deleted
   */
  static async exists(droneId: string): Promise<boolean> {
    const count = await prisma.drone.count({
      where: {
        id: droneId,
        deletedAt: null,
      },
    });

    return count > 0;
  }
}
