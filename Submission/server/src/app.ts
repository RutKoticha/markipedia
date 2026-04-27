import express from "express";
import cors from "cors";
import helmet from "helmet";
import passport from "passport";
import cookieParser from "cookie-parser";
import { configurePassport } from "./shared/config/passport";

import { authRoutes } from "./features/auth/auth.routes";
import { articleRoutes } from "./features/articles/articles.routes";
// import { contributionsRoutes } from "./features/contributions";
import { usersRoutes } from "./features/users";

import errorMiddleware from "./shared/middleware/error.middleware";
import rateLimitMiddleware from "./shared/middleware/rate-limit.middleware";
import requestLogger from "./shared/middleware/request-logger.middleware";

const app = express();

app.use(helmet());

// Enhanced CORS configuration to handle preflight requests properly
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      const allowedOrigins = ["http://localhost:5173", "http://localhost:3000"];
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
      "Cache-Control",
      "X-File-Name",
    ],
    exposedHeaders: ["Content-Length", "X-Foo", "X-Bar"],
    preflightContinue: false,
    optionsSuccessStatus: 200,
  })
);

// Additional OPTIONS handling for preflight requests
app.options("*", (req, res) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin);
  res.header(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,PATCH,DELETE,OPTIONS"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type,Authorization,X-Requested-With,Accept,Origin,Cache-Control,X-File-Name"
  );
  res.header("Access-Control-Allow-Credentials", "true");
  res.sendStatus(200);
});

configurePassport();
app.use(passport.initialize());

app.use(cookieParser()); // Add cookie parser middleware

app.use(rateLimitMiddleware);

// CORS debugging middleware
app.use((req, res, next) => {
  if (req.method === "OPTIONS" || req.method === "PATCH") {
    console.log(`${req.method} ${req.url}`);
    console.log("Origin:", req.headers.origin);
    console.log(
      "Access-Control-Request-Method:",
      req.headers["access-control-request-method"]
    );
    console.log(
      "Access-Control-Request-Headers:",
      req.headers["access-control-request-headers"]
    );
  }
  next();
});

app.use(requestLogger);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory with CORS headers
app.use(
  "/uploads",
  (req, res, next) => {
    res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.header("Cross-Origin-Resource-Policy", "cross-origin");
    res.header("Access-Control-Allow-Credentials", "true");
    next();
  },
  express.static("uploads")
);

app.use("/api/auth", authRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/users", usersRoutes);

app.get("/status", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

app.use(errorMiddleware);

export default app;
