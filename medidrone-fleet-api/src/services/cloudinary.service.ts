// src/services/cloudinary.service.ts

import { Readable } from "stream";
import cloudinary from "../config/cloudinary.config.js";

export class CloudinaryService {
  /**
   * Upload image buffer to Cloudinary
   * @param buffer - Image file buffer from multer
   * @param folder - Folder name in Cloudinary (default: "backend-api-medidrone-fleet/medication-images")
   * @returns Cloudinary upload result with secure_url
   */
  static async uploadImage(
    buffer: Buffer,
    folder: string = "backend-api-medidrone-fleet/medication-images"
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "image",
          transformation: [
            { width: 1000, height: 1000, crop: "limit" }, // Max dimensions
            { quality: "auto" }, // Auto quality optimization
            { fetch_format: "auto" }, // Auto format (WebP if supported)
          ],
        },
        (error, result) => {
          if (error) {
            reject(new Error(`Cloudinary upload failed: ${error.message}`));
          } else {
            resolve(result!.secure_url);
          }
        }
      );

      // Convert buffer to stream and pipe to Cloudinary
      const readableStream = Readable.from(buffer);
      readableStream.pipe(uploadStream);
    });
  }

  /**
   * Delete image from Cloudinary
   * @param imageUrl - Full Cloudinary URL
   * @returns Deletion result
   */
  static async deleteImage(imageUrl: string): Promise<void> {
    try {
      // Extract public_id from URL
      // Example: https://res.cloudinary.com/cloud/image/upload/v123/folder/image.jpg
      const parts = imageUrl.split("/");
      const uploadIndex = parts.indexOf("upload");
      if (uploadIndex === -1) {
        throw new Error("Invalid Cloudinary URL");
      }

      // Get everything after "upload/v{version}/"
      const publicIdWithExtension = parts.slice(uploadIndex + 2).join("/");
      const publicId = publicIdWithExtension.replace(/\.[^/.]+$/, ""); // Remove extension

      await cloudinary.uploader.destroy(publicId);
    } catch (error: any) {
      console.error("Cloudinary deletion error:", error.message);
      // Don't throw error - allow operation to continue even if image deletion fails
    }
  }

  /**
   * Validate if string is a Cloudinary URL
   * @param url - URL to validate
   * @returns boolean
   */
  static isCloudinaryUrl(url: string): boolean {
    return url.includes("cloudinary.com");
  }
}
