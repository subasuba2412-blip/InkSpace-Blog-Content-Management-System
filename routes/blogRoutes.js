
const express = require("express");
const router = express.Router();

const {
    createBlog,
    getAllBlogs,
    getMyBlogs,
    getBlogById,
    updateBlog,
    deleteBlog
} = require("../controllers/blogController");

const { protect } = require("../middleware/authMiddleware");

// Create Blog (Login Required)
router.post("/", protect, createBlog);

// Get All Published Blogs (Public)
router.get("/", getAllBlogs);
// Get My Blogs (Login Required)
router.get("/my-blogs", protect, getMyBlogs);
router.get("/:id", getBlogById);
// Update Blog (Login Required)
router.put("/:id", protect, updateBlog);

// Delete Blog (Login Required)
router.delete("/:id", protect, deleteBlog);


module.exports = router;
