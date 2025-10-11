// src/config/env.ts

import dotenv from "dotenv";
dotenv.config();

// Validate required environment variables
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env");
}

if (!process.env.NODE_ENV) {
  throw new Error("NODE_ENV is missing in .env");
}

if (!process.env.PORT) {
  throw new Error("PORT is missing in .env");
}

if (!process.env.HOST_URL) {
  throw new Error("HOST_URL is missing in .env");
}

// Cloudinary config
if (!process.env.CLOUDINARY_CLOUD_NAME) {
  throw new Error("CLOUDINARY_CLOUD_NAME is missing in .env");
}

if (!process.env.CLOUDINARY_API_KEY) {
  throw new Error("CLOUDINARY_API_KEY is missing in .env");
}

if (!process.env.CLOUDINARY_API_SECRET) {
  throw new Error("CLOUDINARY_API_SECRET is missing in .env");
}

export const ENV = {
  PORT: process.env.PORT || 4000,
  DATABASE_URL: process.env.DATABASE_URL,
  NODE_ENV: process.env.NODE_ENV || "development",
  HOST_URL: process.env.HOST_URL || `http://localhost:${process.env.PORT}`,

  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
};
