// src/utils/apiResponse.ts

import { Response } from "express";

interface ApiResponseData {
  success: boolean;
  message: string;
  data?: any;
  error?: any;
  statusCode: number;
}

export class ApiResponse {
  /**
   * Send success response
   */
  static success(res: Response, message: string, data?: any, statusCode = 200) {
    const response: ApiResponseData = {
      success: true,
      message,
      data,
      statusCode,
    };
    return res.status(statusCode).json(response);
  }

  /**
   * Send error response
   */
  static error(res: Response, message: string, error?: any, statusCode = 500) {
    const response: ApiResponseData = {
      success: false,
      message,
      error,
      statusCode,
    };
    return res.status(statusCode).json(response);
  }

  /**
   * Send validation error response
   */
  static validationError(res: Response, errors: any) {
    return ApiResponse.error(res, "Validation failed", errors, 400);
  }

  /**
   * Send not found response
   */
  static notFound(res: Response, resource: string) {
    return ApiResponse.error(res, `${resource} not found`, null, 404);
  }

  /**
   * Send bad request response
   */
  static badRequest(res: Response, message: string, error?: any) {
    return ApiResponse.error(res, message, error, 400);
  }

  /**
   * Send created response
   */
  static created(res: Response, message: string, data?: any) {
    return ApiResponse.success(res, message, data, 201);
  }
}
