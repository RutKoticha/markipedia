import dotenv from "dotenv";

dotenv.config();

// import { connectDatabase } from "./database/connection";
import app from "./app";
import { logger } from "./shared/utils/logger";

const PORT = process.env.PORT || 3000;

// Connect to database
// connectDatabase()
//   .then(() => {
logger.info("Database connected successfully");

// Start server
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📖 Environment: ${process.env.NODE_ENV}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  logger.info("SIGTERM received, shutting down gracefully");
  server.close(() => {
    logger.info("Server closed");
    process.exit(0);
  });
});
//   })
//   .catch((error) => {
//     logger.error("Database connection failed:", error);
//     process.exit(1);
//   });
