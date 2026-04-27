import mongoose from "mongoose";
import { BaseError, ErrorCodes } from "../errors";
import { logger } from "./logger";

class DatabaseConnectionError extends BaseError {
  statusCode = 500;
  errorCode = ErrorCodes.DATABASE_CONNECTION_ERROR;
  isOperational = true;

  constructor(message: string) {
    super(message);
    this.name = "DatabaseConnectionError";
  }

  serialize() {
    return {
      message: this.message,
      code: this.errorCode,
      details: { isOperational: this.isOperational },
    };
  }
}

class DatabaseConfig {
  private static instance: DatabaseConfig;
  private isConnected = false;
  private connectionRetries = 0;
  private readonly maxRetries = 5;
  private retryDelay = 5000;

  private constructor() {}

  public static getInstance(): DatabaseConfig {
    if (!DatabaseConfig.instance) {
      DatabaseConfig.instance = new DatabaseConfig();
    }

    return DatabaseConfig.instance;
  }

  /**
   * Connect to MongoDB database
   */
  public async connect(): Promise<void> {
    try {
      const mongoUri = this.getMongoUri();
      const options = this.getConnectionOptions();

      logger.info("🔄 Connecting to MongoDB...");

      await mongoose.connect(mongoUri, options);

      this.isConnected = true;
      this.connectionRetries = 0;

      logger.info("✅ Successfully connected to MongoDB");
      logger.info(`📊 Database: ${mongoose.connection.name}`);
      logger.info(
        `🌐 MongoDB Host: ${mongoose.connection.host}:${mongoose.connection.port}`
      );
    } catch (error: any) {
      await this.handleConnectionError(error);
    }
  }

  /**
   * Disconnect from MongoDB
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.isConnected) {
        await mongoose.disconnect();
        this.isConnected = false;
        logger.info("🔌 Disconnected from MongoDB");
      }
    } catch (error: any) {
      console.error("❌ Error disconnecting from MongoDB:", error.message);
      throw new DatabaseConnectionError(
        `Failed to disconnect from database: ${error.message}`
      );
    }
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): {
    isConnected: boolean;
    readyState: number;
    host?: string;
    name?: string;
  } {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
  }

  /**
   * Setup database event listeners
   */
  public setupEventListeners(): void {
    // Connection successful
    mongoose.connection.on("connected", () => {
      logger.info("📡 Mongoose connected to MongoDB");
      this.isConnected = true;
    });

    // Connection error
    mongoose.connection.on("error", (error) => {
      console.error("❌ Mongoose connection error:", error.message);
      this.isConnected = false;
    });

    // Connection disconnected
    mongoose.connection.on("disconnected", () => {
      logger.info("📴 Mongoose disconnected from MongoDB");
      this.isConnected = false;
    });

    // Connection reconnected
    mongoose.connection.on("reconnected", () => {
      logger.info("🔄 Mongoose reconnected to MongoDB");
      this.isConnected = true;
    });

    // If the Node process ends, close the Mongoose connection
    process.on("SIGINT", async () => {
      try {
        await this.disconnect();
        logger.info("👋 Database connection closed through app termination");
        process.exit(0);
      } catch (error) {
        console.error("Error during graceful shutdown:", error);
        process.exit(1);
      }
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (reason: any) => {
      if (reason.name === "MongoError" || reason.name === "MongooseError") {
        console.error("🚨 Unhandled MongoDB rejection:", reason);
      }
    });
  }

  /**
   * Get MongoDB connection URI
   */
  private getMongoUri(): string {
    const {
      MONGO_URI,
      MONGO_HOST = "localhost",
      MONGO_PORT = "27017",
      MONGO_DATABASE = "markipedia",
      MONGO_USERNAME,
      MONGO_PASSWORD,
      NODE_ENV = "development",
    } = process.env;

    // If MONGO_URI is provided, use it directly
    if (MONGO_URI) {
      return MONGO_URI;
    }

    // Build URI from individual components
    let uri = "mongodb://";

    // Add authentication if provided
    if (MONGO_USERNAME && MONGO_PASSWORD) {
      uri += `${MONGO_USERNAME}:${MONGO_PASSWORD}@`;
    }

    uri += `${MONGO_HOST}:${MONGO_PORT}/${MONGO_DATABASE}`;

    // Add additional options for production
    if (NODE_ENV === "production") {
      uri += "?retryWrites=true&w=majority";
    }

    return uri;
  }

  /**
   * Get Mongoose connection options
   */
  private getConnectionOptions(): mongoose.ConnectOptions {
    const { NODE_ENV = "development" } = process.env;

    const baseOptions: mongoose.ConnectOptions = {
      // Connection timeout (30 seconds)
      serverSelectionTimeoutMS: 30000,
      // Socket timeout (45 seconds)
      socketTimeoutMS: 45000,
      // Buffer commands when disconnected
      bufferCommands: false,
      // Maximum number of connections in pool
      maxPoolSize: NODE_ENV === "production" ? 50 : 10,
      // Minimum number of connections in pool
      minPoolSize: NODE_ENV === "production" ? 5 : 1,
      // Close connections after 30 seconds of inactivity
      maxIdleTimeMS: 30000,
    };

    // Production-specific options
    if (NODE_ENV === "production") {
      return {
        ...baseOptions,
        // Enable retryable writes
        retryWrites: true,
        // Write concern
        w: "majority",
        // Journal writes
        journal: true,
        // Read preference
        readPreference: "primary",
        // Heartbeat frequency
        heartbeatFrequencyMS: 10000,
      };
    }

    return baseOptions;
  }

  /**
   * Handle connection errors with retry logic
   */
  private async handleConnectionError(error: any): Promise<void> {
    console.error(
      `❌ MongoDB connection failed (Attempt ${this.connectionRetries + 1}/${
        this.maxRetries
      }):`,
      error.message
    );

    this.connectionRetries++;

    if (this.connectionRetries >= this.maxRetries) {
      const errorMessage = `Failed to connect to MongoDB after ${this.maxRetries} attempts: ${error.message}`;
      console.error("🚨", errorMessage);
      throw new DatabaseConnectionError(errorMessage);
    }

    logger.info(
      `🔄 Retrying connection in ${this.retryDelay / 1000} seconds...`
    );

    await new Promise((resolve) => setTimeout(resolve, this.retryDelay));

    // Exponential backoff
    this.retryDelay *= 1.5;

    await this.connect();
  }
}

// Export singleton instance and utility functions
const db = DatabaseConfig.getInstance();

/**
 * Initialize database connection
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    db.setupEventListeners();
    await db.connect();
  } catch (error) {
    console.error("🚨 Failed to initialize database connection:", error);
    throw error;
  }
};

/**
 * Close database connection
 */
export const disconnectDatabase = async (): Promise<void> => {
  await db.disconnect();
};

/**
 * Get database connection status
 */
export const getDatabaseStatus = () => {
  return db.getConnectionStatus();
};

export default db;
