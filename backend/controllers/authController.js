
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// User Registration
const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            securityQuestion,
            securityAnswer
        } = req.body;

        if (
            !name ||
            !email ||
            !password ||
            !securityQuestion ||
            !securityAnswer
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const hashedSecurityAnswer = await bcrypt.hash(
            securityAnswer.trim().toLowerCase(),
            10
        );

        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            securityQuestion,
            securityAnswer: hashedSecurityAnswer
        });

        res.status(201).json({
            success: true,
            message: "Registration successful!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// User Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


 // Get Security Question
const getSecurityQuestion = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found"
            });
        }

        if (!user.securityQuestion) {
            return res.status(400).json({
                success: false,
                message: "Security question is not configured"
            });
        }

        res.status(200).json({
            success: true,
            securityQuestion: user.securityQuestion
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve security question"
        });
    }
};


// Verify Security Answer
const verifySecurityAnswer = async (req, res) => {
    try {
        const { email, securityAnswer } = req.body;

        if (!email || !securityAnswer) {
            return res.status(400).json({
                success: false,
                message: "Email and security answer are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user || !user.securityAnswer) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or security answer"
            });
        }

        const isMatch = await bcrypt.compare(
            securityAnswer.trim().toLowerCase(),
            user.securityAnswer
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Incorrect security answer"
            });
        }

        const resetToken = jwt.sign(
            {
                id: user._id,
                purpose: "password-reset"
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        res.status(200).json({
            success: true,
            message: "Security answer verified successfully!",
            resetToken
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { resetToken, newPassword } = req.body;

        if (!resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 6 characters"
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(
                resetToken,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: "Reset session expired. Please try again."
            });
        }

        if (decoded.purpose !== "password-reset") {
            return res.status(400).json({
                success: false,
                message: "Invalid reset request"
            });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);

        await user.save();

        res.status(200).json({
            success: true,
            message: "Password reset successful! Please login."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getSecurityQuestion,
    verifySecurityAnswer,
    resetPassword
};
