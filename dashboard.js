
const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

const token = localStorage.getItem("token");

if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

// Safe HTML display
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load My Blogs
async function loadMyBlogs() {
    try {
        const response = await fetch(`${API_URL}/blogs/my-blogs`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load blogs");
        }

        const allBlogs = data.blogs;

        document.getElementById("totalBlogs").textContent = allBlogs.length;

        const publishedCount = allBlogs.filter(
            blog => blog.status === "published"
        ).length;

        document.getElementById("publishedBlogs").textContent = publishedCount;

        const container = document.getElementById("blogsContainer");

        if (allBlogs.length === 0) {
            container.innerHTML = "<p>No blogs created yet. Start writing!</p>";
            return;
        }

        container.innerHTML = allBlogs.map(blog => `
            <div class="stat-card">
                <h3>${escapeHTML(blog.title)}</h3>

                <p>${escapeHTML(blog.excerpt || blog.content.substring(0, 100))}</p>

                <p>Category: ${escapeHTML(blog.category)}</p>

                <p>Status: ${escapeHTML(blog.status)}</p>

                
<div class="blog-actions">
    <a href="blog-details.html?id=${encodeURIComponent(blog._id)}"
       class="read-more-btn">
        Read More <i class="fas fa-arrow-right"></i>
    </a>

    <a href="edit-blog.html?id=${encodeURIComponent(blog._id)}"
       class="edit-blog-btn">
        <i class="fas fa-edit"></i> Edit
    </a>
</div>
<button class="delete-blog-btn"
        onclick="deleteBlog('${blog._id}')">
    <i class="fas fa-trash"></i> Delete
</button>
            </div>
        `).join("");

    } catch (error) {
        console.error("Error loading blogs:", error);

        document.getElementById("blogsContainer").textContent =
            error.message;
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

loadMyBlogs();


// Delete Blog
async function deleteBlog(blogId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(
            `http://localhost:5000/api/blogs/${encodeURIComponent(blogId)}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete blog");
        }

        alert("Blog deleted successfully!");

        loadMyBlogs();

    } catch (error) {
        alert(error.message);
    }
}
