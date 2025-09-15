import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import onFinished from 'on-finished';

const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = process.hrtime();

  onFinished(res, (err, finalRes) => {
    const endTime = process.hrtime(startTime);
    const responseTime = (endTime[0] * 1e3 + endTime[1] * 1e-6).toFixed(2);
    const { method, originalUrl } = req;
    const { statusCode } = finalRes;
    const message = `${method} ${originalUrl} ${statusCode} ${responseTime}ms`;

    if (err) {
      logger.error(message, { error: err });
    } else if (statusCode >= 400) {
      logger.warn(message);
    } else {
      logger.info(message);
    }
  });

  next();
};

export default requestLogger;
