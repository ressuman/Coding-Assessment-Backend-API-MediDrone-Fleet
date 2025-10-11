// src/index.ts

import { testConnection } from "./config/db.test-connection.js";
import { ENV } from "./config/env.js";
import prisma from "./config/prisma.client.js";
import { createServer } from "./server.js";

const app = createServer();

const PORT = ENV.PORT || 4766;
const HOST_URL = ENV.HOST_URL || `http://localhost:${PORT}`;

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    app.listen(PORT, () => {
      console.log("🚀 ============================================");
      console.log(`🚁 MediDrone Fleet API Server`);
      console.log("🚀 ============================================");
      console.log(`📡 Server Status: RUNNING`);
      console.log(`📡 Server is running on port ${PORT}`);
      console.log(`🌍 Environment: ${ENV.NODE_ENV}`);
      console.log(`🔗 Base URL: ${HOST_URL}`);
      console.log(`🔗 Local: http://localhost:${PORT}`);
      console.log("🚀 ============================================");
      console.log("");
      console.log("📚 API Documentation:");
      console.log(`📖 Swagger UI: ${HOST_URL}/api-docs`);
      console.log(`📄 OpenAPI JSON: ${HOST_URL}/api-docs.json`);
      console.log("");
      console.log("🔍 Quick Access:");
      console.log(`❤️ Health Check: ${HOST_URL}/api/health`);
      console.log(`🚁 List Drones: ${HOST_URL}/api/drones`);
      console.log(`💊 List Medications: ${HOST_URL}/api/medications`);
      console.log("");
      console.log("💡 Getting Started:");
      console.log(`   1. Visit ${HOST_URL}/api-docs for interactive docs`);
      console.log("   2. Use the 'Try it out' feature to test endpoints");
      console.log("   3. View request/response schemas and examples");
      console.log("🚀 ============================================");
      console.log("🔧 Features:");
      console.log("   ✓ Drone fleet management (11 endpoints)");
      console.log("   ✓ Medication inventory (8 endpoints)");
      console.log("   ✓ Battery monitoring (≥25% threshold)");
      console.log("   ✓ Weight capacity validation");
      console.log("   ✓ State machine transitions");
      console.log("   ✓ Cloudinary image uploads");
      console.log("   ✓ Soft delete audit trail");
      console.log("   ✓ Comprehensive validation (Zod)");
      console.log("🚀 ============================================");
      console.log(`📚 Health Check: http://localhost:${PORT}/api/health`);
      console.log("🚀 ============================================");
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n⚠️  Shutting down gracefully...");
  await prisma.$disconnect();
  console.log("✅ Database connection closed");
  console.log("👋 MediDrone Fleet API stopped");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n⚠️  Shutting down gracefully...");
  await prisma.$disconnect();
  console.log("✅ Database connection closed");
  console.log("👋 MediDrone Fleet API stopped");
  process.exit(0);
});

// // Handle uncaught exceptions
// process.on("uncaughtException", (error) => {
//   console.error("❌ Uncaught Exception:", error);
//   process.exit(1);
// });

// // Handle unhandled promise rejections
// process.on("unhandledRejection", (reason, promise) => {
//   console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
//   process.exit(1);
// });

// Start the server
startServer();
