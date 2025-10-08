// src/config/env.ts

import dotenv from "dotenv";
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing in .env");
}

if (!process.env.NODE_ENV) {
  throw new Error("NODE_ENV is missing in .env");
}

if (!process.env.PORT) {
  throw new Error("PORT is missing in .env");
}

export const ENV = {
  PORT: process.env.PORT || 4000,
  DATABASE_URL: process.env.DATABASE_URL,
  NODE_ENV: process.env.NODE_ENV || "development",
};
