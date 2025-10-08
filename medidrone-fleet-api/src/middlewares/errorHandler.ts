// src/middlewares/errorHandler.ts

import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { ENV } from "../config/env.js";
import { ApiResponse } from "../utils/apiResponse.js";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("Error:", err);

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === "P2002") {
      const field = (err.meta?.target as string[])?.join(", ") || "field";
      return ApiResponse.badRequest(
        res,
        `A record with this ${field} already exists`,
        { code: err.code }
      );
    }

    // Record not found
    if (err.code === "P2025") {
      return ApiResponse.notFound(res, "Record");
    }

    // Foreign key constraint failed
    if (err.code === "P2003") {
      return ApiResponse.badRequest(res, "Related record does not exist", {
        code: err.code,
      });
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return ApiResponse.badRequest(res, "Invalid data provided", {
      details: err.message,
    });
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  return ApiResponse.error(
    res,
    message,
    ENV.NODE_ENV === "development" ? err.stack : undefined,
    statusCode
  );
};
