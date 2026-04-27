import { Request } from 'express';
import { IUserDocument } from '../features/users/users.model';

declare global {
  namespace Express {
    interface Request {
      user?: IUserDocument;
    }
  }
}
