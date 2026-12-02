import { Router } from "express";
import passport from "../config/passport.js";

import {
  signup,
  showSignup,
  showLogin,
  logout,
} from "../controllers/authController.js";

const router = Router();

router.get("/signup", showSignup);
router.post("/signup", signup);

router.get("/login", showLogin);

router.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
  }),
  (req, res) => {
    res.redirect("/dashboard");
  }
);

router.post("/logout", logout);

export default router;