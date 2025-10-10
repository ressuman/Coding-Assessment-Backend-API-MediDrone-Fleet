// src/server.ts

import cors from "cors";
import express, { Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middlewares/errorHandler.js";
import routes from "./routes/index.js";

export const createServer = (): Application => {
  const app = express();

  // Middleware
  app.use(express.json({ limit: "10mb" })); // Support base64 images
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app.use(cors());
  app.use(helmet());
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

  // CORS - Allow all origins in development
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept, Authorization"
    );
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Root route
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to MediDrone Fleet API",
      version: "1.0.0",
      documentation: "/api/health",
      endpoints: {
        drones: "/api/drones",
        medications: "/api/medications",
      },
    });
  });

  // API routes
  app.use("/api", routes);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
};
