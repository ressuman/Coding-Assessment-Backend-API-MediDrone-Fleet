// src/index.ts

import { testConnection } from "./config/db.test-connection.js";
import { ENV } from "./config/env.js";
import prisma from "./config/prisma.client.js";
import { createServer } from "./server.js";

const app = createServer();

const PORT = ENV.PORT || 4766;

// Start server
const startServer = async () => {
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log("🚀 ============================================");
      console.log(`🚁 MediDrone Fleet API Server`);
      console.log(`📡 Server is running on port ${PORT}`);
      console.log(`🌍 Environment: ${ENV.NODE_ENV}`);
      console.log(`🔗 Local: http://localhost:${PORT}`);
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
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n⚠️  Shutting down gracefully...");
  await prisma.$disconnect();
  process.exit(0);
});

// Start the server
startServer();
