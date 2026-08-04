const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/sendEmail");
const User = require("../models/User");



const generateToken = require("../utils/generateToken");

// Register user
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    const allowedRoles = ["patient", "donor"];

    const selectedRole = allowedRoles.includes(role)
      ? role
      : "patient";

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: selectedRole,
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while registering user",
    });
  }
};

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Server error while logging in",
    });
  }
};

// Get logged-in user profile
const getProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};
const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire =
      Date.now() + 15 * 60 * 1000;

    await user.save({
      validateBeforeSave: false,
    });

    const frontendUrl =
      process.env.CLIENT_URL || "http://localhost:5173";

    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: user.email,

        subject: "Reset Your Password - AI Healthcare",

        text: `
Hello ${user.name},

You requested a password reset.

Reset link:
${resetUrl}

This link will expire in 15 minutes.

If you did not request this, ignore this email.

AI Healthcare
        `.trim(),

        html: `
          <div style="max-width:620px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;background:#f8fafc;">
            <div style="padding:24px;border-radius:16px 16px 0 0;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#ffffff;">
              <h1 style="margin:0;">AI Healthcare</h1>
              <p style="margin:8px 0 0;">Password Reset Request</p>
            </div>

            <div style="padding:26px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;background:#ffffff;">
              <h2 style="margin-top:0;color:#172554;">
                Reset your password
              </h2>

              <p style="color:#475569;line-height:1.7;">
                Hello ${user.name},
              </p>

              <p style="color:#475569;line-height:1.7;">
                Click the button below to create a new password.
                This link is valid for 15 minutes.
              </p>

              <a
                href="${resetUrl}"
                style="
                  display:inline-block;
                  margin:18px 0;
                  padding:13px 20px;
                  border-radius:10px;
                  background:#2563eb;
                  color:#ffffff;
                  text-decoration:none;
                  font-weight:700;
                "
              >
                Reset Password
              </a>

              <p style="color:#64748b;line-height:1.7;">
                If the button does not work, copy and paste this link:
              </p>

              <p style="word-break:break-all;color:#2563eb;">
                ${resetUrl}
              </p>

              <p style="color:#94a3b8;font-size:13px;">
                If you did not request a password reset, ignore this email.
              </p>
            </div>
          </div>
        `,
      });

      return res.status(200).json({
        success: true,
        message: "Password reset link sent to your email",
      });
    } catch (emailError) {
      user.resetPasswordToken = null;
      user.resetPasswordExpire = null;

      await user.save({
        validateBeforeSave: false,
      });

      console.error(
        "Forgot password email error:",
        emailError.message
      );

      return res.status(500).json({
        success: false,
        message: "Unable to send password reset email",
      });
    }
  } catch (error) {
    console.error(
      "Forgot password error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Server error while processing reset request",
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Password and confirm password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 6 characters",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Password reset link is invalid or has expired",
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    try {
      await sendEmail({
        to: user.email,

        subject:
          "Password Changed Successfully - AI Healthcare",

        text: `
Hello ${user.name},

Your AI Healthcare account password was changed successfully.

If you did not make this change, contact the administrator immediately.

AI Healthcare
        `.trim(),

        html: `
          <div style="max-width:620px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;background:#f8fafc;">
            <div style="padding:24px;border-radius:16px 16px 0 0;background:linear-gradient(135deg,#059669,#047857);color:#ffffff;">
              <h1 style="margin:0;">AI Healthcare</h1>
              <p style="margin:8px 0 0;">Password Updated</p>
            </div>

            <div style="padding:26px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;background:#ffffff;">
              <h2 style="margin-top:0;color:#166534;">
                Password changed successfully ✅
              </h2>

              <p style="color:#475569;line-height:1.7;">
                Hello ${user.name},
              </p>

              <p style="color:#475569;line-height:1.7;">
                Your AI Healthcare account password has been updated successfully.
              </p>

              <p style="color:#64748b;line-height:1.7;">
                You can now login using your new password.
              </p>
            </div>
          </div>
        `,
      });
    } catch (emailError) {
      console.error(
        "Password changed email error:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. You can now login.",
    });
  } catch (error) {
    console.error(
      "Reset password error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Server error while resetting password",
    });
  }
};
// Change logged-in user's password
const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message:
          "New password must contain at least 6 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password and confirm password do not match",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const passwordMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const samePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from current password",
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject:
          "Password Changed Successfully - AI Healthcare",
        text: `
Hello ${user.name},

Your password was changed successfully.

If you did not make this change, contact the administrator immediately.

AI Healthcare
        `.trim(),
        html: `
          <div style="max-width:620px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;background:#f8fafc;">
            <div style="padding:24px;border-radius:16px 16px 0 0;background:linear-gradient(135deg,#059669,#047857);color:#ffffff;">
              <h1 style="margin:0;">AI Healthcare</h1>
              <p style="margin:8px 0 0;">Security Update</p>
            </div>

            <div style="padding:26px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;background:#ffffff;">
              <h2 style="margin-top:0;color:#166534;">
                Password changed successfully ✅
              </h2>

              <p style="color:#475569;line-height:1.7;">
                Hello ${user.name},
              </p>

              <p style="color:#475569;line-height:1.7;">
                Your AI Healthcare account password has been changed successfully.
              </p>

              <p style="color:#64748b;line-height:1.7;">
                If you did not make this change, contact the administrator immediately.
              </p>
            </div>
          </div>
        `,
      });
    } catch (emailError) {
      console.error(
        "Change password email error:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error(
      "Change password error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while changing password",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
  forgotPassword,
resetPassword,
changePassword,
};