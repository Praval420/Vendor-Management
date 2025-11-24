const { createLogger, format, transports } = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const { combine, timestamp, printf } = format;

const serilogLikeFormat = printf(({ level, message, timestamp, ...meta }) => {
  const logObj = {
    Timestamp: timestamp,
    Level: level.toUpperCase(),
    Message: message,
    Properties: meta || {}
  };
  return JSON.stringify(logObj);
});

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(timestamp(), serilogLikeFormat),
  transports: [
    new DailyRotateFile({
      filename: 'logs/application-%DATE%.tfile',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      utc: true
    }),
    new transports.Console({ format: combine(timestamp(), serilogLikeFormat) })
  ],
  exitOnError: false
});

module.exports = logger;
