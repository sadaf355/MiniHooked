import winston from "winston";
import path from "path";
import env from "./env.js";

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "white",
};

winston.addColors(colors);

const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
  winston.format.printf(
    (info) => `[${info.timestamp}] [${info.level.toUpperCase()}]: ${info.message}`,
  ),
);

const transports = [
  // Always log errors separately
  new winston.transports.File({
    filename: path.join("logs", "error.log"),
    level: "error",
    format: winston.format.combine(winston.format.json()),
  }),
  // Combined log repository
  new winston.transports.File({
    filename: path.join("logs", "combined.log"),
    format: winston.format.combine(winston.format.json()),
  }),
];

// In development, log colorized events to the console
if (env.NODE_ENV === "development") {
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        winston.format.printf((info) => `[${info.timestamp}] [${info.level}]: ${info.message}`),
      ),
      level: "debug",
    }),
  );
}

export const logger = winston.createLogger({
  level: env.NODE_ENV === "development" ? "debug" : "info",
  levels,
  format,
  transports,
});

export default logger;
