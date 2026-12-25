import { Request, Response } from "express";
import sendEmail from "../utils/sendEmail";
import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { registerSchema, loginSchema, resetPasswordSchema} from "../validations/authValidation";

// JUST FOR TESTING PURPOSE
export const testEmail = async (req: Request, res: Response) => {
  try {
    await sendEmail({
      to: process.env.EMAIL_USER as string,
      subject: "LinkNest SMTP Test",
      text: "Congratulations! Your LinkNest email configuration is working."
    });

    return res.status(200).json({
      message: "Test email sent successfully"
    });

  } catch (error) {
    //console.error("Email error:", error);

    return res.status(500).json({
      message: "Failed to send test email"
    });
  }
};

// REGISTER
export const register = async (req: Request, res: Response) => {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({ message: result.error.issues[0].message });
    }

    const { username, email, password } = result.data;

    // check if user exists
    const existingUser = await User.findOne({
      $or: [
        {email: email.trim().toLowerCase()},
        {username: username.trim().toLowerCase()}
      ]
    });
    if(existingUser){
      if(existingUser.email === email.trim().toLowerCase()){
        return res.status(400).json({message: "Email already registered"});
      }
      return res.status(400).json({message: "Username already taken"});
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const user = await User.create({
      username,
      email,
      passwordHash: hashedPassword
    });

    res.status(201).json({
      message: "User registered successfully",
      token: jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET as string,
        { expiresIn: "7d" }
      ),
      userId: user._id
    });

  } catch (error) {
    //console.error(error);
    res.status(500).json({ message: `Server error:` });
  }
};

// LOGIN
export const login = async (req: Request, res: Response) => {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.error.issues[0].message
      });
    }

    const { email, password } = result.data;

    // find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // compare password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        username: user.username,
        email: user.email
      }
    });

  } catch (error) {
    //console.error(error);
    res.status(500).json({ message: `Server error:` });
  }
};

// FORGOT PASSWORD

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    // Find user
    const user = await User.findOne({ email });

    // Generic response to avoid revealing registered emails
    if (!user) {
      return res.status(200).json({
        message: "If the account exists, a password reset link will be sent."
      });
    }

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash the token
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set token expiry (10 minutes)
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    // Save hashed token and expiry
    user.resetPasswordTokenHash = hashedToken;
    user.resetPasswordExpiresAt = expiry;

    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Reset Your LinkNest Password",
      text: `
        Hello ${user.username},

        We received a request to reset your LinkNest password.

        Click the link below to reset your password:
        http://localhost:5173/reset-password?token=${resetToken}

        This link will expire in 10 minutes.

        If you did not request a password reset, you can safely ignore this email.

        Regards,
        LinkNest Team`
    });

    return res.status(200).json({
      message: "If the account exists, a password reset link will be sent."
    });

  } catch (error) {
    //console.error(error);
    return res.status(500).json({
      message: "Server error"
    });
  }
};

// RESET PASSWORD

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const result = resetPasswordSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: result.error.issues[0].message
      });
    }

    const { token, newPassword } = result.data;

    // Hash the received token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find user with matching, non-expired token
    const user = await User.findOne({
      resetPasswordTokenHash: hashedToken,
      resetPasswordExpiresAt: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset link"
      });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    user.passwordHash = hashedPassword;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully"
    });

  } catch (error) {
    //console.error(error);
    return res.status(500).json({
      message: "Server error"
    });
  }
};
