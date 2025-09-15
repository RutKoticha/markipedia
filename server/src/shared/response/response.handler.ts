import { Response } from 'express';

interface IResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: any;
}

class ResponseHandler {
  public static success<T>(
    res: Response,
    data: T,
    message = 'Success',
    statusCode = 200,
  ) {
    const response: IResponse<T> = {
      success: true,
      message,
      data,
    };
    res.status(statusCode).json(response);
  }

  public static error(res: Response, error: any, statusCode = 500) {
    const response: IResponse<null> = {
      success: false,
      message: error.message || 'Internal Server Error',
      error: {
        name: error.name,
        isOperational: error.isOperational,
      },
    };
    res.status(error.statusCode || statusCode).json(response);
  }
}

export default ResponseHandler;
