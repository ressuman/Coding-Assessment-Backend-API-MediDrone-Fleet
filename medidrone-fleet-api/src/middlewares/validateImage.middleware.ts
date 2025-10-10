// src/middlewares/validateImage.middleware.ts

import { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../utils/apiResponse.js";

/**
 * Middleware to validate image presence
 * Checks if either a file was uploaded OR image URL/base64 provided in body
 * Must run AFTER multer middleware
 */
export const validateImagePresence = (required: boolean = true) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const hasFile = !!req.file;
    const hasImageInBody = !!req.body.image;

    if (required && !hasFile && !hasImageInBody) {
      return ApiResponse.badRequest(
        res,
        "Image is required — please upload a file or provide a URL/base64 string."
      );
    }

    // If file uploaded, add a placeholder to body.image for validation to pass
    if (hasFile && !hasImageInBody) {
      req.body.image = "file_uploaded"; // Temporary placeholder
    }

    next();
  };
};
