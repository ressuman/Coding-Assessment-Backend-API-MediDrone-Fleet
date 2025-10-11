// src/config/swagger.ts

//import fs from "fs";
//import { dirname, join } from "path";
//import swaggerJsdoc from "swagger-jsdoc";
//import { fileURLToPath } from "url";

// Get current directory in ESM
//const __filename = fileURLToPath(import.meta.url);
//const __dirname = dirname(__filename);

// // Detect whether we're in build (dist) or dev (src)
// const baseDir = fs.existsSync(join(__dirname, "../routes"))
//   ? join(__dirname, "../routes") // ✅ dev mode (src)
//   : join(__dirname, "../../src/routes"); // ✅ build mode (dist)

// const srcRoutes = join(__dirname, "../routes");
// const distRoutes = join(__dirname, "../../dist/routes");

// // Pick whichever exists
// const routesPath = fs.existsSync(srcRoutes) ? srcRoutes : distRoutes;

// const options: swaggerJsdoc.Options = {
//   definition: {
//     openapi: "3.0.3",
//     info: {
//       title: "MediDrone Fleet API",
//       version: "1.0.0",
//       description: `
//         A comprehensive backend API for managing drones and medication deliveries in a health logistics system.

//         **Features:**
//         - Complete drone fleet management (CRUD operations)
//         - Medication inventory and tracking
//         - Automated loading operations with business rule enforcement
//         - Battery monitoring and state management
//         - Image upload via Cloudinary
//         - Soft delete for audit trails

//         **Business Rules:**
//         - Drones can only be loaded when battery ≥ 25%
//         - Maximum drone weight limit: 500 grams
//         - Drone states: IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
//         - Medications must have valid image (URL, base64, or file upload)
//       `,
//       contact: {
//         name: "Richard Essuman",
//         email: "ressuman001@gmail.com",
//       },
//       license: {
//         name: "ISC",
//         url: "https://opensource.org/licenses/ISC",
//       },
//     },
//     servers: [
//       {
//         url: ENV.HOST_URL || " http://localhost:4766",
//         description: "Development server",
//       },
//       {
//         url: "https://ressuman-backend-api-medidrone-fleet.onrender.com",
//         description: "Production server",
//       },
//     ],
//     tags: [
//       {
//         name: "Health",
//         description: "API health check endpoints",
//       },
//       {
//         name: "Drones",
//         description: "Drone fleet management operations",
//       },
//       {
//         name: "Medications",
//         description: "Medication inventory, tracking and management operations",
//       },
//     ],
//     components: {
//       schemas: {
//         // ==================== ENUMS ====================
//         DroneModel: {
//           type: "string",
//           enum: ["Lightweight", "Middleweight", "Cruiserweight", "Heavyweight"],
//           description:
//             "Drone model/category classification based on weight capacity",
//         },
//         DroneState: {
//           type: "string",
//           enum: [
//             "IDLE",
//             "LOADING",
//             "LOADED",
//             "DELIVERING",
//             "DELIVERED",
//             "RETURNING",
//           ],
//           description:
//             "Drone operational state following the delivery lifecycle. Current operational state of the drone",
//         },
//         // ==================== DRONE SCHEMAS ====================
//         Drone: {
//           type: "object",
//           properties: {
//             id: {
//               type: "string",
//               format: "uuid",
//               description: "Unique drone identifier",
//               example: "f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454",
//             },
//             serialNumber: {
//               type: "string",
//               maxLength: 100,
//               description: "Auto-generated unique serial number (CUID)",
//               example: "clxx1234567890abcdef",
//             },
//             model: {
//               $ref: "#/components/schemas/DroneModel",
//             },
//             weightLimit: {
//               type: "number",
//               format: "decimal",
//               minimum: 0,
//               maximum: 500,
//               description: "Maximum payload weight in grams (1 decimal place)",
//               example: 250.5,
//             },
//             batteryCapacity: {
//               type: "integer",
//               minimum: 0,
//               maximum: 100,
//               description: "Battery level as percentage",
//               example: 85,
//             },
//             state: {
//               $ref: "#/components/schemas/DroneState",
//             },
//             medications: {
//               type: "array",
//               items: {
//                 $ref: "#/components/schemas/Medication",
//               },
//               description: "List of medications loaded on the drone",
//             },
//             createdAt: {
//               type: "string",
//               format: "date-time",
//               description: "Timestamp of drone registration",
//             },
//             updatedAt: {
//               type: "string",
//               format: "date-time",
//               description: "Timestamp of last update",
//             },
//             deletedAt: {
//               type: "string",
//               format: "date-time",
//               nullable: true,
//               description: "Soft delete timestamp (null if active)",
//             },
//           },
//         },
//         RegisterDroneInput: {
//           type: "object",
//           required: ["model", "weightLimit"],
//           properties: {
//             serialNumber: {
//               type: "string",
//               maxLength: 100,
//               description:
//                 "Optional custom serial number (auto-generated if not provided)",
//               example: "DRONE-2025-001",
//             },
//             model: {
//               $ref: "#/components/schemas/DroneModel",
//             },
//             weightLimit: {
//               type: "number",
//               minimum: 0.1,
//               maximum: 500,
//               description: "Weight limit in grams (max 1 decimal place)",
//               example: 250.5,
//             },
//             batteryCapacity: {
//               type: "integer",
//               minimum: 0,
//               maximum: 100,
//               default: 100,
//               description: "Initial battery capacity (defaults to 100%)",
//               example: 100,
//             },
//             state: {
//               $ref: "#/components/schemas/DroneState",
//               default: "IDLE",
//               description: "Initial state (defaults to IDLE)",
//             },
//           },
//         },
//         UpdateDroneInput: {
//           type: "object",
//           properties: {
//             model: {
//               $ref: "#/components/schemas/DroneModel",
//             },
//             weightLimit: {
//               type: "number",
//               format: "decimal",
//               minimum: 0.1,
//               maximum: 500,
//               example: 450.0,
//             },
//             batteryCapacity: {
//               type: "integer",
//               minimum: 0,
//               maximum: 100,
//               example: 85,
//             },
//             state: {
//               $ref: "#/components/schemas/DroneState",
//             },
//           },
//         },
//         LoadDroneInput: {
//           type: "object",
//           required: ["medicationIds"],
//           properties: {
//             medicationIds: {
//               type: "array",
//               items: {
//                 type: "string",
//                 format: "uuid",
//               },
//               minItems: 1,
//               maxItems: 20,
//               description:
//                 "Array of medication IDs to load onto drone (1-20 items)",
//               example: [
//                 "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
//                 "b2c3d4e5-6f7g-8h9i-0j1k-l2m3n4o5p6q7",
//               ],
//             },
//           },
//         },

//         // ==================== MEDICATION SCHEMAS ====================
//         Medication: {
//           type: "object",
//           properties: {
//             id: {
//               type: "string",
//               format: "uuid",
//               description: "Unique medication identifier",
//               example: "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
//             },
//             name: {
//               type: "string",
//               maxLength: 255,
//               pattern: "^[a-zA-Z0-9_-]+$",
//               description:
//                 "Medication name (letters, numbers, hyphens, underscores only)",
//               example: "Aspirin-500mg",
//             },
//             weight: {
//               type: "number",
//               format: "decimal",
//               minimum: 0.01,
//               maximum: 99999.99,
//               description: "Weight in grams (max 2 decimal places)",
//               example: 50.25,
//             },
//             code: {
//               type: "string",
//               maxLength: 100,
//               pattern: "^[A-Z0-9_]+$",
//               description:
//                 "Unique medication code (uppercase letters, numbers, underscores only)",
//               example: "ASP_500_MG",
//             },
//             image: {
//               type: "string",
//               description: "Image URL (Cloudinary) or base64 encoded string",
//               example:
//                 "https://res.cloudinary.com/dljydeppw/image/upload/v1234567890/medication.jpg",
//             },
//             droneId: {
//               type: "string",
//               format: "uuid",
//               nullable: true,
//               description:
//                 "ID of drone carrying this medication (null if unassigned)",
//               example: null,
//             },
//             drone: {
//               $ref: "#/components/schemas/Drone",
//               nullable: true,
//               description: "Associated drone details (null if not assigned)",
//             },
//             createdAt: {
//               type: "string",
//               format: "date-time",
//             },
//             updatedAt: {
//               type: "string",
//               format: "date-time",
//             },
//             deletedAt: {
//               type: "string",
//               format: "date-time",
//               nullable: true,
//             },
//           },
//         },
//         RegisterMedicationInput: {
//           type: "object",
//           required: ["name", "weight", "code", "image"],
//           properties: {
//             name: {
//               type: "string",
//               maxLength: 255,
//               pattern: "^[a-zA-Z0-9_-]+$",
//               description:
//                 "Medication name (alphanumeric, hyphens, underscores)",
//               example: "Paracetamol-1000mg",
//             },
//             weight: {
//               type: "number",
//               format: "decimal",
//               minimum: 0.01,
//               maximum: 99999.99,
//               description: "Weight in grams (max 2 decimal places)",
//               example: 75.5,
//             },
//             code: {
//               type: "string",
//               maxLength: 100,
//               pattern: "^[A-Z0-9_]+$",
//               description:
//                 "Unique code (UPPERCASE letters, numbers, underscores)",
//               example: "PARA_1000_MG",
//             },
//             image: {
//               type: "string",
//               description:
//                 "Image URL or base64 string (required if no file uploaded via multipart/form-data)",
//               example: "https://example.com/paracetamol.jpg",
//             },
//           },
//         },
//         UpdateMedicationInput: {
//           type: "object",
//           properties: {
//             name: {
//               type: "string",
//               maxLength: 255,
//               pattern: "^[a-zA-Z0-9_-]+$",
//               example: "Aspirin_Modified",
//             },
//             weight: {
//               type: "number",
//               format: "decimal",
//               minimum: 0.01,
//               maximum: 99999.99,
//               example: 60.0,
//             },
//             image: {
//               type: "string",
//               description: "New image URL or base64 string",
//               example: "https://example.com/new-image.jpg",
//             },
//           },
//           description: "Note: Code field cannot be updated (unique identifier)",
//         },

//         // ==================== RESPONSE SCHEMAS ====================
//         ApiResponse: {
//           type: "object",
//           properties: {
//             success: {
//               type: "boolean",
//               description: "Operation success status",
//             },
//             message: {
//               type: "string",
//               description: "Human-readable response message",
//             },
//             data: {
//               type: "object",
//               description: "Response payload",
//             },
//             statusCode: {
//               type: "integer",
//               description: "HTTP status code",
//             },
//           },
//         },
//         ErrorResponse: {
//           type: "object",
//           properties: {
//             success: {
//               type: "boolean",
//               example: false,
//             },
//             message: {
//               type: "string",
//               example: "Error message",
//             },
//             error: {
//               type: "object",
//               nullable: true,
//               description: "Error details (development mode only)",
//             },
//             statusCode: {
//               type: "integer",
//               example: 400,
//             },
//           },
//         },
//         ValidationError: {
//           type: "object",
//           properties: {
//             success: {
//               type: "boolean",
//               example: false,
//             },
//             message: {
//               type: "string",
//               example: "Validation failed",
//             },
//             error: {
//               type: "array",
//               items: {
//                 type: "object",
//                 properties: {
//                   field: {
//                     type: "string",
//                     example: "body.weightLimit",
//                   },
//                   message: {
//                     type: "string",
//                     example: "Weight limit cannot exceed 500 grams",
//                   },
//                 },
//               },
//             },
//             statusCode: {
//               type: "integer",
//               example: 400,
//             },
//           },
//         },
//         PaginationResponse: {
//           type: "object",
//           properties: {
//             total: {
//               type: "integer",
//               description: "Total number of records",
//               example: 50,
//             },
//             page: {
//               type: "integer",
//               description: "Current page number",
//               example: 1,
//             },
//             limit: {
//               type: "integer",
//               description: "Records per page",
//               example: 20,
//             },
//             totalPages: {
//               type: "integer",
//               description: "Total number of pages",
//               example: 3,
//             },
//           },
//         },
//       },
//       responses: {
//         BadRequest: {
//           description: "Bad Request - Invalid input data",
//           content: {
//             "application/json": {
//               schema: {
//                 $ref: "#/components/schemas/ValidationError",
//               },
//             },
//           },
//         },
//         NotFound: {
//           description: "Resource not found",
//           content: {
//             "application/json": {
//               schema: {
//                 $ref: "#/components/schemas/ErrorResponse",
//               },
//               example: {
//                 success: false,
//                 message: "Drone not found",
//                 error: null,
//                 statusCode: 404,
//               },
//             },
//           },
//         },
//         ValidationError: {
//           description: "Validation error",
//           content: {
//             "application/json": {
//               schema: {
//                 $ref: "#/components/schemas/ValidationError",
//               },
//             },
//           },
//         },
//         ServerError: {
//           description: "Internal Server Error",
//           content: {
//             "application/json": {
//               schema: {
//                 $ref: "#/components/schemas/ErrorResponse",
//               },
//               example: {
//                 success: false,
//                 message: "Internal Server Error",
//                 error: "Error details (development mode)",
//                 statusCode: 500,
//               },
//             },
//           },
//         },
//       },
//       parameters: {
//         droneId: {
//           in: "path",
//           name: "droneId",
//           required: true,
//           schema: {
//             type: "string",
//             format: "uuid",
//           },
//           description: "Unique drone identifier (UUID)",
//           example: "f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454",
//         },
//         medicationId: {
//           in: "path",
//           name: "medicationId",
//           required: true,
//           schema: {
//             type: "string",
//             format: "uuid",
//           },
//           description: "Unique medication identifier (UUID)",
//           example: "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
//         },
//         medicationCode: {
//           name: "code",
//           in: "path",
//           required: true,
//           description: "Unique medication code (uppercase)",
//           schema: {
//             type: "string",
//             pattern: "^[A-Z0-9_]+$",
//           },
//           example: "ASP_500",
//         },
//         page: {
//           in: "query",
//           name: "page",
//           schema: {
//             type: "integer",
//             minimum: 1,
//             default: 1,
//           },
//           description: "Page number for pagination",
//         },
//         limit: {
//           in: "query",
//           name: "limit",
//           schema: {
//             type: "integer",
//             minimum: 1,
//             maximum: 100,
//             default: 20,
//           },
//           description: "Number of records per page",
//         },
//       },
//     },
//   },
//   apis: [
//     `${routesPath}/*.ts`, // For dev mode
//     `${routesPath}/*.js`, // For build mode
//   ],
//   //apis: [`${baseDir}/*.ts`, `${baseDir}/*.js`],
//   // apis: [
//   //   join(__dirname, "../routes/drone.routes.ts"),
//   //   join(__dirname, "../routes/medication.routes.ts"),
//   //   join(__dirname, "../routes/index.ts"),
//   // ],
//   //apis: ["./src/routes/*.ts"],
//   // apis: [
//   //   join(__dirname, "../routes/*.ts"),
//   //   join(__dirname, "../routes/*.js"), // In case compiled
//   // ],
// };

// export const swaggerSpec = swaggerJsdoc(options);

// export default swaggerSpec;
