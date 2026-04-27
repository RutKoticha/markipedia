import { Request, Response, NextFunction } from "express";
import ResponseHandler from "../response/response.handler";
import { BaseError } from "../errors/base.error";
import { logger } from "../utils/logger";
import { InternalServerError } from "../errors";

const handleError = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof BaseError && err.isOperational) {
    return ResponseHandler.error(res, err, req);
  }

  logger.error(`An unexpected error occurred: ${err.message}`, err);

  const internalError = new InternalServerError(
    "An unexpected internal server error occurred."
  );
  return ResponseHandler.error(res, internalError, req);
};

export default handleError;
