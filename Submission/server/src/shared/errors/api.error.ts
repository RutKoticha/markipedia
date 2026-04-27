import { BaseError } from "./base.error";
import { ErrorCodes } from "../constants/error-codes.enum";

export class ApiError extends BaseError {
  isOperational: boolean = true;

  constructor(
    public statusCode: number,
    public message: string = "An API error occurred",
    public errorCode: string = ErrorCodes.API_ERROR
  ) {
    super(message);
  }

  serialize() {
    return {
      statusCode: this.statusCode,
      message: this.message,
      code: this.errorCode,
      details: { isOperational: this.isOperational },
    };
  }
}
