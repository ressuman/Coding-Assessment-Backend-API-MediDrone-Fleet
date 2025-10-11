// src/server.ts

import cors from "cors";
import express, { Application } from "express";
//import helmet from "helmet";
import morgan from "morgan";
//import { dirname, join } from "path";
import swaggerUi from "swagger-ui-express";
//import { fileURLToPath } from "url";
//import swaggerSpec from "./config/swagger.js";

// Resolve current directory (ESM-safe)
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

import swaggerSpec from "./config/swagger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import routes from "./routes/index.js";

export const createServer = (): Application => {
  const app = express();

  // Middleware
  app.use(express.json({ limit: "10mb" })); // Support base64 images
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  app.use(cors());
  //app.use(helmet());
  // Helmet configuration - allow Swagger UI resources
  // app.use(
  //   helmet({
  //     contentSecurityPolicy: {
  //       directives: {
  //         defaultSrc: ["'self'"],
  //         styleSrc: ["'self'", "'unsafe-inline'"],
  //         scriptSrc: ["'self'", "'unsafe-inline'"],
  //         imgSrc: ["'self'", "data:", "https:"],
  //       },
  //     },
  //   })
  // );
  app.use(morgan("dev"));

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

  // ==================== SWAGGER DOCUMENTATION ====================
  /**
   * Serve Swagger UI static files manually (fixes 404 on swagger-ui-init.js)
   */
  // app.use(
  //   "/api-docs",
  //   express.static(
  //     join(__dirname, "../../node_modules/swagger-ui-dist") // ✅ Serve swagger-ui assets manually
  //   )
  // );

  /**
   * Swagger UI Route
   * Access interactive API documentation at: http://localhost:4766/api-docs
   */
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(
      swaggerSpec
      // {
      //   explorer: true,
      //   customCss: `
      //     .swagger-ui .topbar { display: none }
      //     .swagger-ui .info { margin: 20px 0 }
      //     .swagger-ui .scheme-container { background: #f7f7f7; padding: 20px }
      //     .swagger-ui .info .title { color: #3b4151; font-size: 2em; }
      //   `,
      //   customSiteTitle: "MediDrone Fleet API Documentation",
      //   customfavIcon: "https://cdn-icons-png.flaticon.com/512/2913/2913133.png",
      //   //customfavIcon: "https://swagger.io/favicon.ico",
      // }
    )
  );

  /**
   * Swagger JSON Route
   * Access raw OpenAPI spec at: http://localhost:4766/api-docs.json
   */
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  // ==================== ROOT ROUTE ====================
  /**
   * API Root - API information, welcome message with documentation links
   */
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to MediDrone Fleet API",
      version: "1.0.0",
      author: {
        name: "Richard Essuman",
        email: "ressuman001@gmail.com",
      },
      documentation: {
        swagger: "/api-docs",
        openapi: "/api-docs.json",
      },
      endpoints: {
        health: "/api/health",
        drones: "/api/drones",
        medications: "/api/medications",
      },
      features: [
        "Drone fleet management",
        "Medication inventory tracking",
        "Automated loading validation with business rules",
        "Battery monitoring (25% threshold)",
        "Weight capacity enforcement",
        "State machine transitions",
        "Soft delete audit trail",
        "Cloudinary image storage",
      ],
      quickStart: {
        viewDocs: "Visit /api-docs for interactive API documentation",
        healthCheck: "GET /api/health",
        listDrones: "GET /api/drones",
        listMedications: "GET /api/medications",
      },
    });
  });

  // API routes
  /**
   * Mount API routes
   * All endpoints prefixed with /api
   */
  app.use("/api", routes);

  // Error handler (must be last)
  /**
   * Global error handler (must be last)
   * Handles Prisma errors, validation errors, and general exceptions
   */
  app.use(errorHandler);

  return app;
};
