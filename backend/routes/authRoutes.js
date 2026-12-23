
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getSecurityQuestion,
    verifySecurityAnswer,
    resetPassword
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get Security Question
router.post("/security-question", getSecurityQuestion);

// Verify Security Answer
router.post("/verify-security-answer", verifySecurityAnswer);

// Reset Password
router.post("/reset-password", resetPassword);

// Protected Profile
router.get("/profile", protect, (req, res) => {
    res.json({
        success: true,
        message: "Protected profile accessed successfully!",
        user: req.user
    });
});

module.exports = router;
