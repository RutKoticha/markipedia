export abstract class BaseError extends Error {
  abstract statusCode: number;
  abstract errorCode: string;
  abstract isOperational: boolean;

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }

  abstract serialize(): {
    message: string;
    code: string;
    details: { isOperational: boolean };
  };
}
