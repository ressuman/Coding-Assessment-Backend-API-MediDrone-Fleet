// src/routes/index.ts

import { Router } from "express";
import droneRoutes from "./drone.routes.js";
import medicationRoutes from "./medication.routes.js";

const router = Router();

/**
 * Health check endpoint
 * GET /api/health
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MediDrone Fleet API is running",
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
/**
 * Mount drone routes
 * All drone endpoints: /api/drones/*
 */
router.use("/drones", droneRoutes);

/**
 * Mount medication routes
 * All medication endpoints: /api/medications/*
 */
router.use("/medications", medicationRoutes);

/**
 * 404 handler for undefined API routes
 */
router.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    path: req.originalUrl,
  });
});

export default router;
