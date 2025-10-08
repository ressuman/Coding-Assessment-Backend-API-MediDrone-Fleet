// src/config/db.test-connection.ts

import prisma from "./prisma.client.js";

export async function testConnection() {
  try {
    await prisma.$connect();
    console.log("✅ Successfully connected to Neon database!");

    console.log("✅ Database connected successfully");

    // Test query
    const droneCount = await prisma.drone.count();
    console.log(`📊 Current drone count: ${droneCount}`);
  } catch (error) {
    console.error("❌ Failed to connect to database:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
