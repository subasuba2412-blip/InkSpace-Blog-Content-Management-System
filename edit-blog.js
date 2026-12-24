
const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

const token = localStorage.getItem("token");

const params = new URLSearchParams(window.location.search);
const blogId = params.get("id");

const form = document.getElementById("editBlogForm");
const message = document.getElementById("formMessage");
const updateBtn = document.getElementById("updateBtn");

// Check Login
if (!token) {
    window.location.href = "login.html";
}

// Load Existing Blog Details
async function loadBlog() {
    if (!blogId) {
        message.textContent = "Blog ID is missing!";
        updateBtn.disabled = true;
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/blogs/${encodeURIComponent(blogId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load blog");
        }

        const blog = data.blog;

        document.getElementById("title").value = blog.title || "";
        document.getElementById("excerpt").value = blog.excerpt || "";

        const categorySelect = document.getElementById("category");

        // Preserve existing category if it is not in the options
        if (
            blog.category &&
            !Array.from(categorySelect.options).some(
                option => option.value === blog.category
            )
        ) {
            const option = document.createElement("option");
            option.value = blog.category;
            option.textContent = blog.category;
            categorySelect.appendChild(option);
        }

        categorySelect.value = blog.category || "General";

        document.getElementById("content").value = blog.content || "";

        document.getElementById("tags").value =
            (blog.tags || []).join(", ");

    } catch (error) {
        message.textContent = error.message;
    }
}

// Update Blog
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    updateBtn.disabled = true;
    updateBtn.textContent = "Updating...";

    const updatedBlog = {
        title: document.getElementById("title").value.trim(),
        excerpt: document.getElementById("excerpt").value.trim(),
        category: document.getElementById("category").value,
        content: document.getElementById("content").value.trim(),
        tags: document.getElementById("tags").value
            .split(",")
            .map(tag => tag.trim())
            .filter(tag => tag !== "")
    };

    try {
        const response = await fetch(
            `${API_URL}/blogs/${encodeURIComponent(blogId)}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(updatedBlog)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Blog update failed");
        }

        alert("Blog updated successfully!");

        window.location.href =
            `blog-details.html?id=${encodeURIComponent(blogId)}`;

    } catch (error) {
        message.textContent = error.message;
        updateBtn.disabled = false;
        updateBtn.innerHTML =
            '<i class="fas fa-save"></i> Update Blog';
    }
});

// Cancel Button
document.getElementById("cancelBtn").addEventListener("click", () => {
    window.location.href = "dashboard.html";
});

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}

// Load Blog
if (token) {
    loadBlog();
}
