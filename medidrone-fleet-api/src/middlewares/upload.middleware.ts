// src/middlewares/upload.middleware.ts

import type { Request } from "express";
import multer from "multer";
import path from "path";

/**
 * Configure multer to use memory storage (no disk writes).
 * This is required for direct Cloudinary uploads using buffers.
 */
const storage = multer.memoryStorage();

/**
 * File filter - accept only valid image types (strict validation)
 */
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype.toLowerCase());

  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
  }
};

/**
 * Multer upload middleware configuration
 */
export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter,
});
