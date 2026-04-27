import { Response, Request } from "express";
import { BaseError } from "../errors";
import { config } from "../config/config";

// Response interfaces
interface ISuccessResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
  requestId?: string;
}

interface IErrorResponse {
  success: boolean;
  message: string;
  error: {
    code: string;
    details: any;
    stack?: string;
  };
  timestamp: string;
  requestId?: string;
}

class ResponseHandler {
  /**
   * Send success response
   */
  public static success<T>(
    res: Response,
    data: T,
    message = "Success",
    statusCode = 200,
    req?: Request
  ): void {
    const response: ISuccessResponse<T> = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
      requestId: req?.headers["x-request-id"] as string,
    };

    res.status(statusCode).json(response);
  }

  /**
   * Send error response
   */
  public static error(
    res: Response,
    error: any,
    req?: Request,
    defaultStatusCode = 500
  ): void {
    let statusCode = defaultStatusCode;
    let errorCode = "UNKNOWN_ERROR";
    let message = "Internal Server Error";
    let details: any = {};

    // Check if error is instance of your BaseError class
    if (error instanceof BaseError) {
      statusCode = error.statusCode;
      const serializedError = error.serialize();
      message = serializedError.message;
      errorCode = serializedError.code;
      details = serializedError.details;
    } else {
      // Handle other known error types
      if (error.statusCode || error.status) {
        statusCode = error.statusCode || error.status;
      }
      if (error.message) {
        message = error.message;
      }
      if (error.code) {
        errorCode = error.code;
      }
      if (typeof error.isOperational === "boolean") {
        details.isOperational = error.isOperational;
      }
    }

    const response: IErrorResponse = {
      success: false,
      message,
      error: {
        code: errorCode,
        details: details,
        // Only include stack trace in development
        ...(config.isDevelopment() && error.stack && { stack: error.stack }),
      },
      timestamp: new Date().toISOString(),
      requestId: req?.headers["x-request-id"] as string,
    };

    res.status(statusCode).json(response);
  }
}

export default ResponseHandler;
