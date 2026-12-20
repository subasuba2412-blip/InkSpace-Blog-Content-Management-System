
const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

const token = localStorage.getItem("token");

if (!token) {
    alert("Please login first!");
    window.location.href = "login.html";
}

const form = document.getElementById("createBlogForm");
const publishBtn = document.getElementById("publishBtn");
const draftBtn = document.getElementById("draftBtn");
const formMessage = document.getElementById("formMessage");

let selectedStatus = "published";

// Publish or Draft
publishBtn.addEventListener("click", () => {
    selectedStatus = "published";
});

draftBtn.addEventListener("click", () => {
    selectedStatus = "draft";
});

// Create Blog
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const blogData = {
        title: document.getElementById("title").value.trim(),
        excerpt: document.getElementById("excerpt").value.trim(),
        category: document.getElementById("category").value,
        content: document.getElementById("content").value.trim(),
        tags: document.getElementById("tags").value
            .split(",")
            .map(tag => tag.trim())
            .filter(Boolean),
        status: selectedStatus
    };

    if (!blogData.title || !blogData.content) {
        formMessage.textContent = "Please enter title and content.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/blogs`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(blogData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Blog creation failed");
        }

        formMessage.textContent = data.message;

        form.reset();
        selectedStatus = "published";

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1200);

    } catch (error) {
        formMessage.textContent = error.message;
    }
});

// Save as Draft
draftBtn.addEventListener("click", () => {
    selectedStatus = "draft";
    form.requestSubmit();
});
