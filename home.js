const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

async function loadPublicBlogs() {
    const container = document.getElementById("publicBlogsContainer");

    try {
        const response = await fetch(`${API_URL}/blogs`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load blogs");
        }

        const blogs = data.blogs || [];

        if (blogs.length === 0) {
            container.innerHTML = "<p>No published blogs available yet.</p>";
            return;
        }

        container.innerHTML = blogs.map(blog => `
            <div class="blog-card">
                <h3>${escapeHTML(blog.title)}</h3>
                <p>${escapeHTML(blog.excerpt || blog.content.substring(0, 120))}</p>
                <span>${escapeHTML(blog.category || "General")}</span>
                <br>
                <a href="blog-details.html?id=${encodeURIComponent(blog._id)}">
                    Read More
                </a>
            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = "<p>Unable to load blogs. Please try again.</p>";
        console.error(error);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

loadPublicBlogs();
