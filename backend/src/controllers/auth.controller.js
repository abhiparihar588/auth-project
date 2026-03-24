import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/user.model.js";
import { OTP } from "../models/otp.model.js";
import { sendEmail } from "../utils/email.js";
import { ENV } from "../config/env.js";

/* ---------------- TOKEN GENERATORS ---------------- */

const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role }, ENV.JWT_ACCESS_SECRET, { expiresIn: "15m" });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, ENV.JWT_REFRESH_SECRET, { expiresIn: "7d" });
};

/* ---------------- OTP GENERATOR ---------------- */

const generateOTP = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/* ---------------- COOKIE HELPER ---------------- */

const setCookies = (res, accessToken, refreshToken) => {
  const options = {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: "lax",
  };

  res.cookie("accessToken", accessToken, {
    ...options,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...options,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

/* ---------------- SIGNUP ---------------- */

export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    let user = await User.findOne({ email });

    if (user && user.isVerified) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (!user) {
      user = await User.create({ name, email, password, isVerified: false });
    }

    const otp = generateOTP();
    const otpHash = await bcrypt.hash(otp, 10);

    await OTP.deleteMany({ email });

    await OTP.create({ email, otp: otpHash });

    const message = `<p>Your verify OTP is: <strong>${otp}</strong>. It expires in 10 minutes.</p>`;

    await sendEmail(email, "Verify Your Email", message);

    res.status(201).json({ message: "OTP sent to your email" });

  } catch (error) {
    next(error);
  }
};

/* ---------------- VERIFY OTP ---------------- */

export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const dbOtp = await OTP.findOne({ email });

    if (!dbOtp) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    const validOtp = await bcrypt.compare(otp, dbOtp.otp);

    if (!validOtp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.isVerified = true;

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    user.refreshToken = hashedRefreshToken;

    await user.save();
    await OTP.deleteMany({ email });

    setCookies(res, accessToken, refreshToken);

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

  } catch (error) {
    next(error);
  }
};

/* ---------------- LOGIN ---------------- */

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await user.comparePassword(password);

    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(401).json({ message: "Please verify your email first" });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = await bcrypt.hash(refreshToken, 10);
    await user.save();

    setCookies(res, accessToken, refreshToken);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

  } catch (error) {
    next(error);
  }
};

/* ---------------- LOGOUT ---------------- */

export const logout = async (req, res, next) => {
  try {
    res.cookie("accessToken", "", { httpOnly: true, expires: new Date(0) });
    res.cookie("refreshToken", "", { httpOnly: true, expires: new Date(0) });

    if (req.user) {
      req.user.refreshToken = undefined;
      await req.user.save();
    }

    res.json({ message: "Logged out successfully" });

  } catch (error) {
    next(error);
  }
};

/* ---------------- REFRESH TOKEN ---------------- */

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      return res.status(401).json({ message: "Not authorized, no refresh token" });
    }

    const decoded = jwt.verify(refreshToken, ENV.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (!user.refreshToken) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!isValid) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const accessToken = generateAccessToken(user._id, user.role);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: ENV.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    res.json({ message: "Token refreshed" });

  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};

/* ---------------- FORGOT PASSWORD ---------------- */

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const otp = generateOTP();
    const otpHash = await bcrypt.hash(otp, 10);

    await OTP.deleteMany({ email });
    await OTP.create({ email, otp: otpHash });

    const message = `<p>Your password reset OTP is: <strong>${otp}</strong>. It expires in 10 minutes.</p>`;

    await sendEmail(email, "Password Reset", message);

    res.json({ message: "Password reset OTP sent" });

  } catch (error) {
    next(error);
  }
};

/* ---------------- RESET PASSWORD ---------------- */

export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    const dbOtp = await OTP.findOne({ email });

    if (!dbOtp) {
      return res.status(400).json({ message: "OTP expired" });
    }

    const validOtp = await bcrypt.compare(otp, dbOtp.otp);

    if (!validOtp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.password = newPassword;
    await user.save();

    await OTP.deleteMany({ email });

    res.json({ message: "Password reset successful" });

  } catch (error) {
    next(error);
  }
};

/* ---------------- RESEND OTP ---------------- */

export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "User already verified" });
    }

    const otp = generateOTP();
    const otpHash = await bcrypt.hash(otp, 10);

    await OTP.deleteMany({ email });
    await OTP.create({ email, otp: otpHash });

    const message = `<p>Your new OTP is: <strong>${otp}</strong>. It expires in 10 minutes.</p>`;

    await sendEmail(email, "Resend OTP", message);

    res.json({ message: "OTP resent successfully" });

  } catch (error) {
    next(error);
  }
};

/* ---------------- GOOGLE OAUTH CALLBACK ---------------- */

export const googleAuthCallback = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      return res.redirect(`${ENV.CLIENT_URL}/login?error=oauth_failed`);
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = await bcrypt.hash(refreshToken, 10);
    await user.save();

    setCookies(res, accessToken, refreshToken);

    res.redirect(`${ENV.CLIENT_URL}/dashboard`);

  } catch (error) {
    next(error);
  }
};