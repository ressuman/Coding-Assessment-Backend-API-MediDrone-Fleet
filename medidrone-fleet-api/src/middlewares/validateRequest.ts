// src/middlewares/validateRequest.ts

import { NextFunction, Request, Response } from "express";
import { ZodError, ZodObject } from "zod";
import { ApiResponse } from "../utils/apiResponse.js";

export const validateRequest = (schema: ZodObject<any, any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.issues.map((err) => ({
          field: err.path.length ? err.path.join(".") : "root",
          message: err.message,
        }));
        return ApiResponse.validationError(res, errorMessages);
      }
      return ApiResponse.error(res, "Validation error", error, 400);
    }
  };
};
