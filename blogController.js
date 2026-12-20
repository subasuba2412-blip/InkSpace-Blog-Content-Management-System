
const Blog = require("../models/Blog");

// Create Blog
const createBlog = async (req, res) => {
    try {
        const { title, content, excerpt, category, image, tags, status } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: "Title and content are required"
            });
        }

        const blog = await Blog.create({
            title,
            content,
            excerpt,
            category,
            image,
            tags,
            status,
            author: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Blog created successfully!",
            blog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Published Blogs
const getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({ status: "published" })
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get My Blogs
const getMyBlogs = async (req, res) => {
    try {
        const blogs = await Blog.find({
            author: req.user.id
        })
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Update Blog
const updateBlog = async (req, res) => {
    try {
        const blog = await Blog.findOne({
            _id: req.params.id,
            author: req.user.id
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found or unauthorized"
            });
        }

        const { title, content, excerpt, category, image, tags, status } = req.body;

        if (title !== undefined) blog.title = title;
        if (content !== undefined) blog.content = content;
        if (excerpt !== undefined) blog.excerpt = excerpt;
        if (category !== undefined) blog.category = category;
        if (image !== undefined) blog.image = image;
        if (tags !== undefined) blog.tags = tags;
        if (status !== undefined) blog.status = status;

        await blog.save();

        res.status(200).json({
            success: true,
            message: "Blog updated successfully!",
            blog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Blog
const deleteBlog = async (req, res) => {
    try {
        const blog = await Blog.findOneAndDelete({
            _id: req.params.id,
            author: req.user.id
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found or unauthorized"
            });
        }

        res.status(200).json({
            success: true,
            message: "Blog deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Single Blog
const getBlogById = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "name email");

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found!"
            });
        }

        if (
            blog.status !== "published" &&
            blog.author._id.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this blog."
            });
        }

        res.status(200).json({
            success: true,
            blog
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch blog.",
            error: error.message
        });
    }
};

module.exports = {
    createBlog,
    getAllBlogs,
    getMyBlogs,
    getBlogById,
    updateBlog,
    deleteBlog
};