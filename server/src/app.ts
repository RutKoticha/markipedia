// src/app.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";

// Import routes
// import authRoutes from "./features/auth/routes";
// import articleRoutes from "./features/articles/routes";
// import suggestionRoutes from "./features/suggestions/routes";
// import userRoutes from "./features/users/routes";

// Import middleware
import errorMiddleware from "./shared/middleware/error.middleware";
import rateLimitMiddleware from "./shared/middleware/rate-limit.middleware";
import requestLogger from "./shared/middleware/request-logger.middleware";

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// 2. Rate limiting
app.use(rateLimitMiddleware);

// 3. Logging
app.use(requestLogger);

// Parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/articles", articleRoutes);
// app.use("/api/suggestions", suggestionRoutes);
// app.use("/api/users", userRoutes);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorMiddleware);

export default app;
