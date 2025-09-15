import winston from 'winston';
const DailyRotateFile = require('winston-daily-rotate-file');

const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.align(),
  winston.format.printf((info) => `${info.timestamp} ${info.level}: ${info.message}`),
);

const transportOptions = {
  allLogs: {
    level: 'info',
    filename: 'logs/all-logs-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '7d',
  },
  exceptions: {
    level: 'error',
    filename: 'logs/exceptions-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '7d',
  },
  console: {
    level: 'debug',
    handleExceptions: true,
    json: false,
    colorize: true,
  },
};

const transports = [
  new DailyRotateFile(transportOptions.allLogs),
  new DailyRotateFile(transportOptions.exceptions),
  new winston.transports.Console(transportOptions.console),
];

export const winstonConfig = {
  format: logFormat,
  transports: transports,
  exitOnError: false,
};
