// prisma/seed.ts

import { DroneModel, DroneState, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clear existing data (optional - be careful in production!)
  await prisma.medication.deleteMany();
  await prisma.drone.deleteMany();
  console.log("🗑️  Cleared existing data");

  // Seed Drones
  console.log("🚁 Creating drones...");

  const drones = await Promise.all([
    // Lightweight drones
    prisma.drone.create({
      data: {
        model: DroneModel.Lightweight,
        weightLimit: 100.0,
        batteryCapacity: 85,
        state: DroneState.IDLE,
      },
    }),
    prisma.drone.create({
      data: {
        model: DroneModel.Lightweight,
        weightLimit: 125.5,
        batteryCapacity: 90,
        state: DroneState.IDLE,
      },
    }),

    // Middleweight drones
    prisma.drone.create({
      data: {
        model: DroneModel.Middleweight,
        weightLimit: 250.0,
        batteryCapacity: 75,
        state: DroneState.LOADING,
      },
    }),
    prisma.drone.create({
      data: {
        model: DroneModel.Middleweight,
        weightLimit: 300.0,
        batteryCapacity: 100,
        state: DroneState.IDLE,
      },
    }),

    // Cruiserweight drones
    prisma.drone.create({
      data: {
        model: DroneModel.Cruiserweight,
        weightLimit: 400.0,
        batteryCapacity: 65,
        state: DroneState.DELIVERING,
      },
    }),
    prisma.drone.create({
      data: {
        model: DroneModel.Cruiserweight,
        weightLimit: 375.5,
        batteryCapacity: 80,
        state: DroneState.LOADED,
      },
    }),

    // Heavyweight drones
    prisma.drone.create({
      data: {
        model: DroneModel.Heavyweight,
        weightLimit: 500.0,
        batteryCapacity: 95,
        state: DroneState.IDLE,
      },
    }),
    prisma.drone.create({
      data: {
        model: DroneModel.Heavyweight,
        weightLimit: 500.0,
        batteryCapacity: 20, // Low battery - can't be loaded
        state: DroneState.RETURNING,
      },
    }),
  ]);

  console.log(`✅ Created ${drones.length} drones`);

  // Seed Medications
  console.log("💊 Creating medications...");

  const medications = await Promise.all([
    // Unassigned medications (available for loading)
    prisma.medication.create({
      data: {
        name: "Paracetamol_500mg",
        weight: 50.25,
        code: "MED_001",
        image: "https://via.placeholder.com/150?text=Paracetamol",
      },
    }),
    prisma.medication.create({
      data: {
        name: "Ibuprofen_200mg",
        weight: 45.5,
        code: "MED_002",
        image: "https://via.placeholder.com/150?text=Ibuprofen",
      },
    }),
    prisma.medication.create({
      data: {
        name: "Amoxicillin_250mg",
        weight: 75.0,
        code: "MED_003",
        image: "https://via.placeholder.com/150?text=Amoxicillin",
      },
    }),
    prisma.medication.create({
      data: {
        name: "Insulin_Vial",
        weight: 120.75,
        code: "INS_001",
        image: "https://via.placeholder.com/150?text=Insulin",
      },
    }),

    // Medications assigned to drones
    prisma.medication.create({
      data: {
        name: "Aspirin_100mg",
        weight: 35.5,
        code: "ASP_001",
        image: "https://via.placeholder.com/150?text=Aspirin",
        droneId: drones[2].id, // Assigned to middleweight drone (LOADING)
      },
    }),
    prisma.medication.create({
      data: {
        name: "Metformin_500mg",
        weight: 60.0,
        code: "MET_001",
        image: "https://via.placeholder.com/150?text=Metformin",
        droneId: drones[2].id, // Assigned to same middleweight drone
      },
    }),
    prisma.medication.create({
      data: {
        name: "Lisinopril_10mg",
        weight: 40.25,
        code: "LIS_001",
        image: "https://via.placeholder.com/150?text=Lisinopril",
        droneId: drones[4].id, // Assigned to cruiserweight drone (DELIVERING)
      },
    }),
    prisma.medication.create({
      data: {
        name: "Atorvastatin_20mg",
        weight: 55.75,
        code: "ATO_001",
        image: "https://via.placeholder.com/150?text=Atorvastatin",
        droneId: drones[5].id, // Assigned to cruiserweight drone (LOADED)
      },
    }),
    prisma.medication.create({
      data: {
        name: "Emergency_Kit",
        weight: 250.0,
        code: "EMG_KIT_001",
        image: "https://via.placeholder.com/150?text=Emergency+Kit",
        droneId: drones[6].id, // Assigned to heavyweight drone (IDLE)
      },
    }),
    prisma.medication.create({
      data: {
        name: "Vaccine_Box",
        weight: 180.5,
        code: "VAC_BOX_001",
        image: "https://via.placeholder.com/150?text=Vaccine+Box",
      },
    }),
  ]);

  console.log(`✅ Created ${medications.length} medications`);

  // Display summary
  console.log("\n📊 Seeding Summary:");
  console.log("─────────────────────────────────────");

  const dronesByState = await prisma.drone.groupBy({
    by: ["state"],
    _count: true,
  });

  console.log("\n🚁 Drones by State:");
  dronesByState.forEach((group) => {
    console.log(`   ${group.state}: ${group._count} drones`);
  });

  const assignedMeds = await prisma.medication.count({
    where: { droneId: { not: null } },
  });
  const unassignedMeds = await prisma.medication.count({
    where: { droneId: null },
  });

  console.log("\n💊 Medications:");
  console.log(`   Assigned to drones: ${assignedMeds}`);
  console.log(`   Available: ${unassignedMeds}`);
  console.log(`   Total: ${medications.length}`);

  console.log("\n✨ Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
