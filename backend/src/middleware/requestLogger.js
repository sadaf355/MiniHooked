import morgan from "morgan";
import logger from "../config/logger.js";
import env from "../config/env.js";

// Custom morgan formatting string
const morganFormat =
  env.NODE_ENV === "development"
    ? ":method :url :status :response-time ms - :res[content-length] bytes"
    : ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent"';

// Write access stream piping logs to Winston HTTP level
const stream = {
  write: (message) => logger.http(message.trim()),
};

export const requestLogger = morgan(morganFormat, { stream });

export default requestLogger;
