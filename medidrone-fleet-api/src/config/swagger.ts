// src/config/swagger.ts

import { ENV } from "./env.js";

export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "MediDrone Fleet API",
    version: "1.0.0",
    description: `
      A comprehensive backend API for managing drones and medication deliveries in a health logistics system.

      **Features:**
      - Complete drone fleet management (CRUD operations)
      - Medication inventory and tracking
      - Automated loading operations with business rule enforcement
      - Battery monitoring and state management
      - Image upload via Cloudinary
      - Soft delete for audit trails

      **Business Rules:**
      - Drones can only be loaded when battery ≥ 25%
      - Maximum drone weight limit: 500 grams
      - Drone states: IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
      - Medications must have valid image (URL, base64, or file upload)
    `,
    contact: {
      name: "Richard Essuman",
      email: "ressuman001@gmail.com",
    },
    license: {
      name: "ISC",
      url: "https://opensource.org/licenses/ISC",
    },
  },
  servers: [
    {
      url: ENV.HOST_URL || "http://localhost:4766",
      description: "Development server",
    },
    {
      url: "https://ressuman-backend-api-medidrone-fleet.onrender.com",
      description: "Production server",
    },
  ],
  tags: [
    {
      name: "Health",
      description: "API health check endpoints",
    },
    {
      name: "Drones",
      description: "Drone fleet management operations",
    },
    {
      name: "Medications",
      description: "Medication inventory, tracking and management operations",
    },
  ],
  paths: {
    // ==================== HEALTH ENDPOINTS ====================
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Health check endpoint",
        description: "Check if the API is running",
        responses: {
          "200": {
            description: "API is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "MediDrone Fleet API is running",
                    },
                    timestamp: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ==================== DRONE ENDPOINTS ====================
    "/api/drones/available": {
      get: {
        summary: "Get available drones for loading",
        description: `Retrieves drones that are available for loading medications.

    **Availability Criteria:**
    - Battery capacity >= minBattery (default 25%)
    - State must be IDLE or LOADING
    - Not soft-deleted (deletedAt is null)

    **Business Rules:**
    - Drones with battery < 25% cannot be loaded for safety
    - Results ordered by battery capacity (highest first)`,
        tags: ["Drones"],
        parameters: [
          {
            name: "minBattery",
            in: "query",
            description: "Minimum battery level required (default 25%)",
            schema: {
              type: "integer",
              minimum: 0,
              maximum: 100,
              default: 25,
            },
            example: 50,
          },
          {
            name: "state",
            in: "query",
            description: "Filter by specific drone state",
            schema: {
              $ref: "#/components/schemas/DroneState",
            },
            example: "IDLE",
          },
        ],
        responses: {
          "200": {
            description: "Available drones retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Available drones retrieved successfully",
                    },
                    data: {
                      type: "object",
                      properties: {
                        drones: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Drone" },
                        },
                        count: {
                          type: "integer",
                          description: "Total count of available drones",
                          example: 3,
                        },
                      },
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones": {
      get: {
        summary: "List all drones with pagination and filtering",
        description: `Retrieves paginated list of drones with optional filtering.

    **Features:**
    - Pagination support (page, limit)
    - Filter by state
    - Filter by minimum battery level
    - Excludes soft-deleted drones
    - Includes associated medications`,
        tags: ["Drones"],
        parameters: [
          { $ref: "#/components/parameters/page" },
          { $ref: "#/components/parameters/limit" },
          {
            name: "state",
            in: "query",
            description: "Filter by drone state",
            schema: { $ref: "#/components/schemas/DroneState" },
          },
          {
            name: "minBattery",
            in: "query",
            description: "Filter by minimum battery level",
            schema: { type: "integer", minimum: 0, maximum: 100 },
          },
        ],
        responses: {
          "200": {
            description: "Drones retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drones retrieved successfully",
                    },
                    data: {
                      type: "object",
                      properties: {
                        drones: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Drone" },
                        },
                        pagination: {
                          $ref: "#/components/schemas/PaginationResponse",
                        },
                      },
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      post: {
        summary: "Register a new drone",
        description: `Registers a new drone in the fleet.

    **Validation Rules:**
    - weightLimit: 0.1 - 500.0 grams (max 1 decimal place)
    - batteryCapacity: 0 - 100% (integer)
    - serialNumber: Auto-generated CUID if not provided
    - state: Defaults to IDLE

    **Constraints:**
    - Serial number must be unique
    - Model must be valid enum value
    - Weight limit cannot exceed 500g (industry standard)
    - Battery must be 0-100% integer`,
        tags: ["Drones"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterDroneInput" },
              examples: {
                heavyweight: {
                  summary: "Heavyweight Drone",
                  value: {
                    model: "Heavyweight",
                    weightLimit: 500.0,
                    batteryCapacity: 100,
                  },
                },
                lightweight: {
                  summary: "Lightweight Drone",
                  value: {
                    model: "Lightweight",
                    weightLimit: 125.5,
                    batteryCapacity: 85,
                    state: "IDLE",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Drone registered successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone registered successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 201 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "409": {
            description: "Serial number already exists",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  success: false,
                  message: "A record with this serialNumber already exists",
                  error: { code: "P2002" },
                  statusCode: 400,
                },
              },
            },
          },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones/{droneId}": {
      get: {
        summary: "Get drone by ID",
        description: `Retrieves detailed information about a specific drone.

    **Includes:**
    - All drone properties
    - Associated medications (excluding soft-deleted)
    **Returns 404 if:**
    - Drone doesn't exist
    - Drone is soft-deleted`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        responses: {
          "200": {
            description: "Drone retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone retrieved successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid UUID format",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      put: {
        summary: "Update drone details",
        description: `Updates one or more drone properties.

    **Updatable Fields:**
    - \`model\`: Drone category
    - \`weightLimit\`: Payload capacity (0.1-500g)
    - \`batteryCapacity\`: Battery level (0-100%)
    - \`state\`: Operational state

    **Non-updatable:**
    - \`serialNumber\`: Immutable unique identifier
    - \`id\`: System-generated UUID

    **Validation:**
    - All fields optional (partial update)
    - Same constraints as registration`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateDroneInput" },
              examples: {
                updateBattery: {
                  summary: "Update battery only",
                  value: { batteryCapacity: 75 },
                },
                updateModel: {
                  summary: "Update model and weight",
                  value: { model: "Cruiserweight", weightLimit: 375.0 },
                },
                fullUpdate: {
                  summary: "Update all fields",
                  value: {
                    model: "Middleweight",
                    weightLimit: 300.0,
                    batteryCapacity: 85,
                    state: "LOADING",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Drone updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone updated successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/ValidationError" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      delete: {
        summary: "Soft delete a drone",
        description: `Performs a soft delete by setting the deletedAt timestamp.

    **Soft Delete Benefits:**
    - Audit trail preservation
    - Data recovery capability
    - Regulatory compliance
    - Drone retirement
    - Decommissioning

    **Behavior:**
    - Sets \`deletedAt\` timestamp
    - Drone remains in database
    **Note:** Drone is excluded from all future queries but data remains in database`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        responses: {
          "200": {
            description: "Drone deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone deleted successfully",
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid UUID",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones/{droneId}/state": {
      patch: {
        summary: "Update drone state",
        description: `Change the operational state of a drone.

    **State Machine Flow:**
    \`\`\`
    IDLE → LOADING → LOADED → DELIVERING → DELIVERED → RETURNING → IDLE
    \`\`\`

    **States:**
    - \`IDLE\`: Ready for loading
    - \`LOADING\`: Currently being loaded
    - \`LOADED\`: Fully loaded, ready for delivery
    - \`DELIVERING\`: In transit
    - \`DELIVERED\`: Medications delivered
    - \`RETURNING\`: Returning to base

    **Valid Transitions:**
    - From IDLE: can go to LOADING
    - From LOADING: can go to LOADED
    - From LOADED: can go to DELIVERING
    - From DELIVERING: can go to DELIVERED
    - From DELIVERED: can go to RETURNING
    - From RETURNING: can go to IDLE

    **Note:** Application doesn't enforce transition rules - implement in business logic if needed

    **Business Logic:**
    - Loading operation auto-transitions LOADING → LOADED
    - Manual state changes allowed for workflow management`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["state"],
                properties: {
                  state: { $ref: "#/components/schemas/DroneState" },
                },
              },
              examples: {
                startLoading: {
                  summary: "Start Loading",
                  value: { state: "LOADING" },
                },
                startDelivery: {
                  summary: "Start Delivery",
                  value: { state: "DELIVERING" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Drone state updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone state updated successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones/{droneId}/battery": {
      patch: {
        summary: "Update drone battery capacity",
        description: `Update the battery level of a drone.

    **Validation:**
    - Must be integer (0-100)
    - Represents percentage

    **Use Cases:**
    - Battery monitoring
    - Charging updates
    - System telemetry

    **Business Rule:**
    - Battery < 25% = Cannot load medications`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["batteryCapacity"],
                properties: {
                  batteryCapacity: {
                    type: "integer",
                    minimum: 0,
                    maximum: 100,
                    description: "Battery level percentage",
                  },
                },
              },
              examples: {
                fullCharge: {
                  summary: "Fully Charged",
                  value: { batteryCapacity: 100 },
                },
                lowBattery: {
                  summary: "Low Battery",
                  value: { batteryCapacity: 15 },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Drone battery updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone battery updated successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      get: {
        summary: "Get drone battery level",
        description: `Check the current battery level of a specific drone.

    **Returns:**
    - Drone ID
    - Serial number
    - Current battery capacity (percentage)

    **Use Cases:**
    - Pre-flight checks
    - Battery monitoring dashboards
    - Load eligibility validation`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        responses: {
          "200": {
            description: "Drone battery level retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone battery level retrieved successfully",
                    },
                    data: {
                      type: "object",
                      properties: {
                        id: { type: "string", format: "uuid" },
                        serialNumber: { type: "string" },
                        batteryCapacity: { type: "integer", example: 85 },
                      },
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones/{droneId}/medications": {
      get: {
        summary: "Get medications loaded on a drone",
        description: `Retrieve all medications currently assigned to a specific drone.

    **Returns:**
    - Array of medications
    - Count of medications

    **Filters:**
    - Only non-deleted medications
    - Only medications with droneId matching the specified drone

    **Use Cases:**
    - Delivery manifest
    - Load verification
    - Weight calculation`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        responses: {
          "200": {
            description: "Drone medications retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Drone medications retrieved successfully",
                    },
                    data: {
                      type: "object",
                      properties: {
                        medications: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Medication" },
                        },
                        count: {
                          type: "integer",
                          description: "Number of medications loaded",
                          example: 3,
                        },
                      },
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/drones/{droneId}/load": {
      post: {
        summary: "Load medications onto a drone",
        description: `Load multiple medications onto a drone with automated validation.

    **Business Rules (Enforced):**
    1. **Battery Check**: Drone battery must be ≥ 25%
    2. **State Check**: Drone must be in IDLE or LOADING state
    3. **Weight Check**: Total weight (current + new) ≤ drone's weight limit
    4. **Availability Check**: Medications must not be assigned to another drone
    5. **Existence Check**: All medication IDs must exist and not be deleted

    **Automatic Actions:**
    - Assigns all medications to the drone (updates droneId)
    - Changes drone state to LOADED
    - Uses database transaction (all-or-nothing)

    **Constraints:**
    - Minimum 1 medication
    - Maximum 20 medications per load

    **Error Scenarios:**
    - Battery < 25%: "Drone battery level is below 25%. Cannot load medications."
    - Wrong state: "Drone cannot be loaded in {state} state. Must be IDLE or LOADING."
    - Weight exceeded: "Total weight ({total}g) exceeds drone capacity ({limit}g)"
    - Already assigned: "Medications already assigned to drones: {codes}"`,
        tags: ["Drones"],
        parameters: [{ $ref: "#/components/parameters/droneId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoadDroneInput" },
              examples: {
                singleMedication: {
                  summary: "Load Single Medication",
                  value: {
                    medicationIds: ["550e8400-e29b-41d4-a716-446655440001"],
                  },
                },
                multipleMedications: {
                  summary: "Load Multiple Medications",
                  value: {
                    medicationIds: [
                      "550e8400-e29b-41d4-a716-446655440001",
                      "550e8400-e29b-41d4-a716-446655440002",
                      "550e8400-e29b-41d4-a716-446655440003",
                    ],
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Medications loaded onto drone successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medications loaded onto drone successfully",
                    },
                    data: { $ref: "#/components/schemas/Drone" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Business rule violation or validation error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                examples: {
                  lowBattery: {
                    summary: "Battery Too Low",
                    value: {
                      success: false,
                      message:
                        "Drone battery level is below 25%. Cannot load medications.",
                      statusCode: 400,
                    },
                  },
                  weightExceeded: {
                    summary: "Weight Limit Exceeded",
                    value: {
                      success: false,
                      message:
                        "Total weight (550g) exceeds drone capacity (500g)",
                      statusCode: 400,
                    },
                  },
                  wrongState: {
                    summary: "Invalid State",
                    value: {
                      success: false,
                      message:
                        "Drone cannot be loaded in DELIVERING state. Must be IDLE or LOADING.",
                      statusCode: 400,
                    },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    // ==================== MEDICATION ENDPOINTS ====================
    "/api/medications": {
      get: {
        summary: "List all medications with filtering and pagination",
        description: `Retrieve a paginated list of medications with advanced filtering options.

    **Query Filters:**
    - \`available\`: Filter by availability status (not assigned to drone)
    - \`code\`: Exact code match
    - \`name\`: Partial name search (case-insensitive)

    **Features:**
    - Pagination (page & limit)
    - Filter by availability (assigned to drone or not)
    - Search by exact code
    - Search by partial name (case-insensitive)
    - Includes drone information if assigned
    - Results ordered by creation date (newest first)
    - Excludes soft-deleted medications

    **Use Cases:**
    - Inventory management
    - Available medication lookup
    - Delivery tracking`,
        tags: ["Medications"],
        parameters: [
          { $ref: "#/components/parameters/page" },
          { $ref: "#/components/parameters/limit" },
          {
            in: "query",
            name: "available",
            schema: { type: "boolean", example: true },
            description: `Filter by availability status:
    - \`true\`: Only unassigned medications (droneId is null)
    - \`false\`: Only assigned medications (droneId is not null)
    - Omit parameter: Return all medications`,
          },
          {
            in: "query",
            name: "code",
            schema: { type: "string", maxLength: 100, example: "ASP_500_MG" },
            description: 'Search by exact medication code (e.g., "ASP_500_MG")',
          },
          {
            in: "query",
            name: "name",
            schema: { type: "string", maxLength: 255, example: "aspirin" },
            description:
              'Search by partial name (case-insensitive, e.g., "aspirin")',
          },
        ],
        responses: {
          "200": {
            description: "Medications retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medications retrieved successfully",
                    },
                    data: {
                      type: "object",
                      properties: {
                        medications: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Medication" },
                        },
                        pagination: {
                          $ref: "#/components/schemas/PaginationResponse",
                        },
                      },
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      post: {
        summary: "Register a new medication",
        description: `Add a new medication to the inventory with image upload support.

      **Three Upload Methods:**
      1. **File Upload** (multipart/form-data): Upload actual image file
      2. **Image URL** (application/json): Provide existing image URL
      3. **Base64** (application/json): Provide base64-encoded image

      **Validation Rules:**
      - \`name\`: Required, letters/numbers/hyphens/underscores only, max 255 chars
      - \`weight\`: Required, positive number, max 99999.99g, max 2 decimal places
      - \`code\`: Required, UPPERCASE letters/numbers/underscores only, max 100 chars, unique
      - \`image\`: Required (file, URL, or base64)

      **Image Processing:**
      - Uploaded files sent to Cloudinary
      - Auto-optimization (format, quality, size)
      - Max dimensions: 1000x1000px
      - Allowed formats: JPEG, PNG, GIF, WebP
      - Max file size: 5MB

      **Constraints:**
      - Code must be globally unique
      - Weight precision: 2 decimal places (pharmaceutical standard)`,
        tags: ["Medications"],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["name", "weight", "code"],
                properties: {
                  name: { type: "string", example: "Aspirin-500mg" },
                  weight: { type: "number", example: 50.25 },
                  code: { type: "string", example: "ASP_500_MG" },
                  image: {
                    type: "string",
                    format: "binary",
                    description:
                      "Image file (JPEG, JPG, PNG, GIF, WebP) - max 5MB",
                  },
                },
              },
              encoding: {
                image: {
                  contentType: "image/jpeg, image/png, image/gif, image/webp",
                },
              },
            },
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterMedicationInput" },
              examples: {
                withURL: {
                  summary: "With Image URL",
                  value: {
                    name: "Paracetamol-1000mg",
                    weight: 75.5,
                    code: "PARA_1000_MG",
                    image: "https://example.com/paracetamol.jpg",
                  },
                },
                withBase64: {
                  summary: "With Base64 Image",
                  value: {
                    name: "Ibuprofen-200mg",
                    weight: 35.75,
                    code: "IBU_200_MG",
                    image: "data:image/png;base64,iVBORw0KGgo...",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Medication registered successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medication registered successfully",
                    },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer", example: 201 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Validation error or business rule violation",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
                examples: {
                  invalidName: {
                    summary: "Invalid Name Format",
                    value: {
                      success: false,
                      message: "Validation failed",
                      error: [
                        {
                          field: "body.name",
                          message:
                            "Name can only contain letters, numbers, hyphens, and underscores",
                        },
                      ],
                      statusCode: 400,
                    },
                  },
                  invalidCode: {
                    summary: "Invalid Code Format",
                    value: {
                      success: false,
                      message: "Validation failed",
                      error: [
                        {
                          field: "body.code",
                          message:
                            "Code can only contain uppercase letters, numbers, and underscores",
                        },
                      ],
                      statusCode: 400,
                    },
                  },
                  weightPrecision: {
                    summary: "Too many decimal places",
                    value: {
                      success: false,
                      message: "Validation failed",
                      error: [
                        {
                          field: "body.weight",
                          message: "Weight can have at most 2 decimal places",
                        },
                      ],
                      statusCode: 400,
                    },
                  },
                  missingImage: {
                    summary: "Missing Image",
                    value: {
                      success: false,
                      message:
                        "Image is required — please upload a file or provide a URL/base64 string.",
                      statusCode: 400,
                    },
                  },
                },
              },
            },
          },
          "409": {
            description: "Duplicate medication code",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  success: false,
                  message: "A record with this code already exists",
                  error: { code: "P2002" },
                  statusCode: 400,
                },
              },
            },
          },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/medications/code/{code}": {
      get: {
        summary: "Get medication by code",
        description: `Retrieve medication details using its unique code identifier.

        **Features:**
        - Exact code match (case-sensitive)
        - Includes assigned drone information (if applicable)
        - Excludes soft-deleted medications

        **Use Cases:**
        - Barcode scanning
        - Quick lookup by medication code
        - Inventory verification

        **Code Format:**
        - Must match: It must be made up entirely of capital letters, numbers, and underscores, with no spaces or special characters
        - Example: \`ASP_500_MG\`, \`PARA_1000\`, \`IBU_200_MG\` for it to work

        **Note:** Must be placed before \`/:medicationId\` route to avoid conflicts

      `,
        tags: ["Medications"],
        parameters: [
          { $ref: "#/components/parameters/medicationCode" },
          {
            in: "path",
            name: "code",
            required: true,
            schema: { type: "string", pattern: "^[A-Z0-9_]+$" },
            description:
              "Unique medication code (uppercase, numbers, underscores)",
            example: "ASP_500_MG",
          },
        ],
        responses: {
          "200": {
            description: "Medication retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medication retrieved successfully",
                    },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid code format",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/medications/{medicationId}": {
      get: {
        summary: "Get medication by ID",
        description: `Retrieve detailed information about a specific medication.

      **Includes:**
      - All medication properties
      - Assigned drone details (if loaded)
      - Image URL (Cloudinary or original)

      **Returns 404 if:**
      - Medication doesn't exist
      - Medication is soft-deleted`,
        tags: ["Medications"],
        parameters: [{ $ref: "#/components/parameters/medicationId" }],
        responses: {
          "200": {
            description: "Medication retrieved successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medication retrieved successfully",
                    },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid UUID format",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      put: {
        summary: "Update medication details",
        description: `Update medication properties with optional image replacement.

      **Updatable Fields:**
      - \`name\`: Medication name
      - \`weight\`: Weight in grams
      - \`image\`: New image (file, URL, or base64)

      **Non-updatable:**
      - \`code\`: Immutable unique identifier
      - \`droneId\`: Use assign/unload endpoints

      **Image Update Behavior:**
      - If new file uploaded: Old Cloudinary image deleted automatically
      - If URL/base64 provided: Replaces existing image reference
      - If omitted: Image remains unchanged

      **Validation:**
      - All fields optional (partial update)
      - Same constraints as registration
      - All validation rules apply to updated values

      **Automatic Cleanup:**
      - Old Cloudinary images deleted to prevent storage bloat
      - External URLs not affected

      **Image Update Options:**
      1. Upload new file (multipart/form-data)
      2. Provide new URL (application/json)
      3. Provide new base64 string (application/json)`,
        tags: ["Medications"],
        parameters: [{ $ref: "#/components/parameters/medicationId" }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  weight: { type: "number" },
                  image: { type: "string", format: "binary" },
                },
              },
            },
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateMedicationInput" },
              examples: {
                updateName: {
                  summary: "Update Name Only",
                  value: { name: "Aspirin-Extended-Release" },
                },
                updateWeight: {
                  summary: "Update Weight Only",
                  value: { weight: 55.75 },
                },
                updateImage: {
                  summary: "Update image URL",
                  value: { image: "https://example.com/new-image.jpg" },
                },
                updateMultiple: {
                  summary: "Update Multiple Fields",
                  value: {
                    name: "Aspirin-500mg-Coated",
                    weight: 52.5,
                    image: "https://example.com/new-image.jpg",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Medication updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medication updated successfully",
                    },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },

      delete: {
        summary: "Soft delete a medication",
        description: `Performs a soft delete by setting the deletedAt timestamp.

      **Actions Performed:**
      1. Sets deletedAt timestamp in database
      2. Deletes associated Cloudinary image (if applicable)

      **Soft Delete Benefits:**
      - Regulatory compliance (audit trail)
      - Data recovery capability
      - Maintains referential integrity
      - Medication remains in database
      - Excluded from queries

      **Image Cleanup:**
      - Cloudinary images: Deleted from cloud storage
      - External URLs: Not affected
      - Base64: No action needed

      **Use Cases:**
      - Medication recall
      - Expiration
      - Regulatory compliance
      - Audit trail maintenance

      **Recovery:**
      - Data retained for recovery/audit
      - Image recovery depends on backup strategy

      **Note:** Medication is excluded from all future queries`,
        tags: ["Medications"],
        parameters: [{ $ref: "#/components/parameters/medicationId" }],
        responses: {
          "200": {
            description: "Medication deleted successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "Medication deleted successfully",
                    },
                    statusCode: { type: "integer", example: 200 },
                  },
                },
              },
            },
          },
          "400": {
            description: "Invalid UUID",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/medications/{medicationId}/unload": {
      patch: {
        summary: "Unload medication from drone",
        description: `Removes medication assignment from drone (sets droneId to null).

    **Use Cases:**
    - After successful delivery
    - Cancelling a delivery
    - Reassigning medication to different drone

    **Validation:**
    - Medication must exist
    - Medication must be currently assigned to a drone

    **Result:** Medication becomes available for new assignments`,
        tags: ["Medications"],
        parameters: [{ $ref: "#/components/parameters/medicationId" }],
        responses: {
          "200": {
            description: "Medication unloaded from drone successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer" },
                  },
                },
              },
            },
          },
          "400": {
            description: "Medication not loaded on any drone",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  success: false,
                  message: "Medication is not loaded on any drone",
                  error: null,
                  statusCode: 400,
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },

    "/api/medications/{medicationId}/assign": {
      patch: {
        summary: "Assign medication to drone",
        description: `Manually assigns a medication to a specific drone.

    **Business Rules (Enforced):**
    1. Medication must exist and not be deleted
    2. Medication must not be already assigned to a drone
    3. Drone must exist and not be deleted
    4. Adding medication weight must not exceed drone's weightLimit

    **Weight Validation:**
    - Current drone load + new medication weight <= drone weightLimit
    - Error if capacity exceeded with detailed message

    **Use Cases:**
    - Manual medication assignment
    - Pre-loading medications before state change
    - Administrative corrections

    **Note:** This is different from \`/api/drones/:droneId/load\` which handles batch loading and state transitions`,
        tags: ["Medications"],
        parameters: [{ $ref: "#/components/parameters/medicationId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["droneId"],
                properties: {
                  droneId: {
                    type: "string",
                    format: "uuid",
                    description: "UUID of the drone to assign medication to",
                    example: "f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Medication assigned to drone successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: { $ref: "#/components/schemas/Medication" },
                    statusCode: { type: "integer" },
                  },
                },
              },
            },
          },
          "400": {
            description: "Business rule violation",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                examples: {
                  alreadyAssigned: {
                    summary: "Medication already assigned",
                    value: {
                      success: false,
                      message: "Medication is already assigned to a drone",
                      error: null,
                      statusCode: 400,
                    },
                  },
                  weightExceeded: {
                    summary: "Weight capacity exceeded",
                    value: {
                      success: false,
                      message:
                        "Adding this medication would exceed drone capacity. Current: 450g, Medication: 75.5g, Limit: 500g",
                      error: null,
                      statusCode: 400,
                    },
                  },
                  droneNotFound: {
                    summary: "Drone not found",
                    value: {
                      success: false,
                      message: "Drone not found",
                      error: null,
                      statusCode: 400,
                    },
                  },
                },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
          "500": { $ref: "#/components/responses/ServerError" },
        },
      },
    },
  },
  components: {
    schemas: {
      // ==================== ENUMS ====================
      DroneModel: {
        type: "string",
        enum: ["Lightweight", "Middleweight", "Cruiserweight", "Heavyweight"],
        description:
          "Drone model/category classification based on weight capacity",
      },
      DroneState: {
        type: "string",
        enum: [
          "IDLE",
          "LOADING",
          "LOADED",
          "DELIVERING",
          "DELIVERED",
          "RETURNING",
        ],
        description:
          "Drone operational state following the delivery lifecycle. Current operational state of the drone",
      },

      // ==================== DRONE SCHEMAS ====================
      Drone: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Unique drone identifier",
            example: "f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454",
          },
          serialNumber: {
            type: "string",
            maxLength: 100,
            description: "Auto-generated unique serial number (CUID)",
            example: "clxx1234567890abcdef",
          },
          model: { $ref: "#/components/schemas/DroneModel" },
          weightLimit: {
            type: "number",
            format: "decimal",
            minimum: 0,
            maximum: 500,
            description: "Maximum payload weight in grams (1 decimal place)",
            example: 250.5,
          },
          batteryCapacity: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            description: "Battery level as percentage",
            example: 85,
          },
          state: { $ref: "#/components/schemas/DroneState" },
          medications: {
            type: "array",
            items: { $ref: "#/components/schemas/Medication" },
            description: "List of medications loaded on the drone",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp of drone registration",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            description: "Timestamp of last update",
          },
          deletedAt: {
            type: "string",
            format: "date-time",
            nullable: true,
            description: "Soft delete timestamp (null if active)",
          },
        },
      },
      RegisterDroneInput: {
        type: "object",
        required: ["model", "weightLimit"],
        properties: {
          serialNumber: {
            type: "string",
            maxLength: 100,
            description:
              "Optional custom serial number (auto-generated if not provided)",
            example: "DRONE-2025-001",
          },
          model: { $ref: "#/components/schemas/DroneModel" },
          weightLimit: {
            type: "number",
            minimum: 0.1,
            maximum: 500,
            description: "Weight limit in grams (max 1 decimal place)",
            example: 250.5,
          },
          batteryCapacity: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            default: 100,
            description: "Initial battery capacity (defaults to 100%)",
            example: 100,
          },
          state: {
            $ref: "#/components/schemas/DroneState",
            default: "IDLE",
            description: "Initial state (defaults to IDLE)",
          },
        },
      },
      UpdateDroneInput: {
        type: "object",
        properties: {
          model: { $ref: "#/components/schemas/DroneModel" },
          weightLimit: {
            type: "number",
            format: "decimal",
            minimum: 0.1,
            maximum: 500,
            example: 450.0,
          },
          batteryCapacity: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            example: 85,
          },
          state: { $ref: "#/components/schemas/DroneState" },
        },
      },
      LoadDroneInput: {
        type: "object",
        required: ["medicationIds"],
        properties: {
          medicationIds: {
            type: "array",
            items: { type: "string", format: "uuid" },
            minItems: 1,
            maxItems: 20,
            description:
              "Array of medication IDs to load onto drone (1-20 items)",
            example: [
              "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
              "b2c3d4e5-6f7g-8h9i-0j1k-l2m3n4o5p6q7",
            ],
          },
        },
      },

      // ==================== MEDICATION SCHEMAS ====================
      Medication: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            description: "Unique medication identifier",
            example: "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
          },
          name: {
            type: "string",
            maxLength: 255,
            pattern: "^[a-zA-Z0-9_-]+$",
            description:
              "Medication name (letters, numbers, hyphens, underscores only)",
            example: "Aspirin-500mg",
          },
          weight: {
            type: "number",
            format: "decimal",
            minimum: 0.01,
            maximum: 99999.99,
            description: "Weight in grams (max 2 decimal places)",
            example: 50.25,
          },
          code: {
            type: "string",
            maxLength: 100,
            pattern: "^[A-Z0-9_]+$",
            description:
              "Unique medication code (uppercase letters, numbers, underscores only)",
            example: "ASP_500_MG",
          },
          image: {
            type: "string",
            description: "Image URL (Cloudinary) or base64 encoded string",
            example:
              "https://res.cloudinary.com/dljydeppw/image/upload/v1234567890/medication.jpg",
          },
          droneId: {
            type: "string",
            format: "uuid",
            nullable: true,
            description:
              "ID of drone carrying this medication (null if unassigned)",
            example: null,
          },
          drone: {
            $ref: "#/components/schemas/Drone",
            nullable: true,
            description: "Associated drone details (null if not assigned)",
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          deletedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      RegisterMedicationInput: {
        type: "object",
        required: ["name", "weight", "code", "image"],
        properties: {
          name: {
            type: "string",
            maxLength: 255,
            pattern: "^[a-zA-Z0-9_-]+$",
            description: "Medication name (alphanumeric, hyphens, underscores)",
            example: "Paracetamol-1000mg",
          },
          weight: {
            type: "number",
            format: "decimal",
            minimum: 0.01,
            maximum: 99999.99,
            description: "Weight in grams (max 2 decimal places)",
            example: 75.5,
          },
          code: {
            type: "string",
            maxLength: 100,
            pattern: "^[A-Z0-9_]+$",
            description:
              "Unique code (UPPERCASE letters, numbers, underscores)",
            example: "PARA_1000_MG",
          },
          image: {
            type: "string",
            description:
              "Image URL or base64 string (required if no file uploaded via multipart/form-data)",
            example: "https://example.com/paracetamol.jpg",
          },
        },
      },
      UpdateMedicationInput: {
        type: "object",
        properties: {
          name: {
            type: "string",
            maxLength: 255,
            pattern: "^[a-zA-Z0-9_-]+$",
            example: "Aspirin_Modified",
          },
          weight: {
            type: "number",
            format: "decimal",
            minimum: 0.01,
            maximum: 99999.99,
            example: 60.0,
          },
          image: {
            type: "string",
            description: "New image URL or base64 string",
            example: "https://example.com/new-image.jpg",
          },
        },
        description: "Note: Code field cannot be updated (unique identifier)",
      },

      // ==================== RESPONSE SCHEMAS ====================
      ApiResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", description: "Operation success status" },
          message: {
            type: "string",
            description: "Human-readable response message",
          },
          data: { type: "object", description: "Response payload" },
          statusCode: { type: "integer", description: "HTTP status code" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Error message" },
          error: {
            type: "object",
            nullable: true,
            description: "Error details (development mode only)",
          },
          statusCode: { type: "integer", example: 400 },
        },
      },
      ValidationError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Validation failed" },
          error: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string", example: "body.weightLimit" },
                message: {
                  type: "string",
                  example: "Weight limit cannot exceed 500 grams",
                },
              },
            },
          },
          statusCode: { type: "integer", example: 400 },
        },
      },
      PaginationResponse: {
        type: "object",
        properties: {
          total: {
            type: "integer",
            description: "Total number of records",
            example: 50,
          },
          page: {
            type: "integer",
            description: "Current page number",
            example: 1,
          },
          limit: {
            type: "integer",
            description: "Records per page",
            example: 20,
          },
          totalPages: {
            type: "integer",
            description: "Total number of pages",
            example: 3,
          },
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Bad Request - Invalid input data",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ValidationError" },
          },
        },
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: {
              success: false,
              message: "Drone not found",
              error: null,
              statusCode: 404,
            },
          },
        },
      },
      ValidationError: {
        description: "Validation error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ValidationError" },
          },
        },
      },
      ServerError: {
        description: "Internal Server Error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: {
              success: false,
              message: "Internal Server Error",
              error: "Error details (development mode)",
              statusCode: 500,
            },
          },
        },
      },
    },
    parameters: {
      droneId: {
        in: "path",
        name: "droneId",
        required: true,
        schema: { type: "string", format: "uuid" },
        description: "Unique drone identifier (UUID)",
        example: "f8c3de3d-1fea-4d7c-a8b0-29f63c4c3454",
      },
      medicationId: {
        in: "path",
        name: "medicationId",
        required: true,
        schema: { type: "string", format: "uuid" },
        description: "Unique medication identifier (UUID)",
        example: "a1b2c3d4-5e6f-7g8h-9i0j-k1l2m3n4o5p6",
      },
      medicationCode: {
        name: "code",
        in: "path",
        required: true,
        description: "Unique medication code (uppercase)",
        schema: { type: "string", pattern: "^[A-Z0-9_]+$" },
        example: "ASP_500",
      },
      page: {
        in: "query",
        name: "page",
        schema: { type: "integer", minimum: 1, default: 1 },
        description: "Page number for pagination",
      },
      limit: {
        in: "query",
        name: "limit",
        schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        description: "Number of records per page",
      },
    },
  },
};

export default swaggerSpec;
