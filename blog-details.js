
const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

const token = localStorage.getItem("token");

const params = new URLSearchParams(window.location.search);
const blogId = params.get("id");

// Load Blog Details
async function loadBlogDetails() {
    const message = document.getElementById("message");

    if (!blogId) {
        message.textContent = "Blog ID is missing!";
        return;
    }

    try {
        const headers = {};

        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(
            `${API_URL}/blogs/${encodeURIComponent(blogId)}`,
            {
                method: "GET",
                headers
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load blog.");
        }

        const blog = data.blog;

        document.getElementById("blogTitle").textContent = blog.title || "";
        document.getElementById("blogCategory").textContent =
            blog.category || "General";
        document.getElementById("blogExcerpt").textContent =
            blog.excerpt || "";
        document.getElementById("blogContent").textContent =
            blog.content || "";
        document.getElementById("blogAuthor").textContent =
            "By " + (blog.author?.name || "Unknown Author");
        document.getElementById("blogDate").textContent =
            blog.createdAt
                ? new Date(blog.createdAt).toLocaleDateString()
                : "";

        const tagsContainer = document.getElementById("blogTags");
        tagsContainer.innerHTML = "";

        (blog.tags || []).forEach(tag => {
            const span = document.createElement("span");
            span.textContent = "#" + tag;
            tagsContainer.appendChild(span);
        });

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    }
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

loadBlogDetails();
