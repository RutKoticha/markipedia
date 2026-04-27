import { Request, Response, NextFunction } from "express";
import { z, ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { ValidationError } from "../errors";

export const validate = (schema: z.ZodObject<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        const fieldErrors = validationError.details.map((detail) => ({
          field: detail.path.join("."),
          message: detail.message,
        }));
        next(new ValidationError(fieldErrors));
      }
      next(error);
    }
  };
};
