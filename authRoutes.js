
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Protected Profile
router.get("/profile", protect, (req, res) => {
    res.json({
        success: true,
        message: "Protected profile accessed successfully!",
        user: req.user
    });
});

module.exports = router;
