

import "dotenv/config";
import express from "express";
import session from "express-session";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";

import { prisma } from "./lib/prisma.js";
import passport from "./config/passport.js";
import authRouter from "./routes/authRouter.js";
import fileRouter from "./routes/fileRouter.js";
import folderRouter from "./routes/folderRouter.js";
import { requireAuth } from "./middleware/authMiddleware.js";

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set("view engine", "ejs");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
    }),
  })
);

// Passport authentication
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.get("/", (req, res) => {
  res.redirect("/dashboard");
});

app.use(authRouter);

// Dashboard
app.get("/dashboard", requireAuth, (req, res) => {
  res.render("dashboard", {
    user: req.user,
  });
});

// File routes
app.use("/files", requireAuth, fileRouter);

// Folder routes
app.use("/folders", requireAuth, folderRouter);

// Error handler
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send("Something went wrong. Please try again.");
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
