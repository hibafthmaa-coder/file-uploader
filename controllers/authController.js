import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

export async function signup(req, res, next) {
  try {
    const { email, password, confirmPassword } = req.body;

    if (!email || !password || !confirmPassword) {
      return res.status(400).send("All fields are required.");
    }

    if (password !== confirmPassword) {
      return res.status(400).send("Passwords do not match.");
    }

    if (password.length < 6) {
      return res.status(400).send("Password must be at least 6 characters.");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).send("Email is already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    res.redirect("/login");
  } catch (error) {
    next(error);
  }
}

export function showSignup(req, res) {
  res.render("auth/signup");
}

export function showLogin(req, res) {
  res.render("auth/login");
}

export function login(req, res, next) {
  // Passport login is handled by the login route.
  res.redirect("/dashboard");
}

export function logout(req, res, next) {
  req.logout((error) => {
    if (error) {
      return next(error);
    }

    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }

      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  });
}