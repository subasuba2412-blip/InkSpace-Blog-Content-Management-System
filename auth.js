
const API_URL = "https://inkspace-blog-content-management-system.onrender.com/api";

// Temporary reset token
let passwordResetToken = "";

// Password Visibility
function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);

    if (!input) {
        console.error("Password input not found:", inputId);
        return;
    }

    const icon = button.querySelector("i");

    if (input.type === "password") {
        input.type = "text";

        if (icon) {
            icon.classList.remove("fa-eye");
            icon.classList.add("fa-eye-slash");
        }

        button.setAttribute("aria-label", "Hide password");

    } else {
        input.type = "password";

        if (icon) {
            icon.classList.remove("fa-eye-slash");
            icon.classList.add("fa-eye");
        }

        button.setAttribute("aria-label", "Show password");
    }
}

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const securityQuestion = document.getElementById("securityQuestion").value;
        const securityAnswer = document.getElementById("securityAnswer").value.trim();

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    securityQuestion,
                    securityAnswer
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            alert("Registration successful! Please login.");
            window.location.href = "login.html";

        } catch (error) {
            alert(error.message);
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const emailInput =
            document.getElementById("loginEmail") ||
            document.getElementById("email");

        const passwordInput =
            document.getElementById("loginPassword") ||
            document.getElementById("password");

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            alert("Login successful!");
            window.location.href = "dashboard.html";

        } catch (error) {
            alert(error.message);
        }
    });
}

// Forgot Password - Get Security Question
const getQuestionBtn = document.getElementById("getQuestionBtn");

if (getQuestionBtn) {
    getQuestionBtn.addEventListener("click", async function() {
        const email = document.getElementById("forgotEmail").value.trim();

        if (!email) {
            alert("Please enter your registered email.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/security-question`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to get security question");
            }

            document.getElementById("displayQuestion").textContent =
                data.securityQuestion;

            document.getElementById("securitySection").hidden = false;
            document.getElementById("forgotEmail").readOnly = true;

        } catch (error) {
            alert(error.message);
        }
    });
}

// Verify Security Answer
const verifyAnswerBtn = document.getElementById("verifyAnswerBtn");

if (verifyAnswerBtn) {
    verifyAnswerBtn.addEventListener("click", async function() {
        const email = document.getElementById("forgotEmail").value.trim();
        const securityAnswer =
            document.getElementById("securityAnswer").value.trim();

        if (!securityAnswer) {
            alert("Please enter your security answer.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/verify-security-answer`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, securityAnswer })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Verification failed");
            }

            passwordResetToken = data.resetToken;

            document.getElementById("verificationSection").hidden = true;
            document.getElementById("resetSection").hidden = false;

            alert("Security answer verified successfully!");

        } catch (error) {
            alert(error.message);
        }
    });
}

// Reset Password
const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {
    forgotForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!passwordResetToken) {
            alert("Please verify your security answer first.");
            return;
        }

        const newPassword = document.getElementById("newPassword").value;
        const confirmNewPassword =
            document.getElementById("confirmNewPassword").value;

        if (newPassword.length < 6) {
            alert("Password must contain at least 6 characters.");
            return;
        }

        if (newPassword !== confirmNewPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    resetToken: passwordResetToken,
                    newPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password reset failed");
            }

            passwordResetToken = "";

            alert("Password reset successful! Please login.");
            window.location.href = "login.html";

        } catch (error) {
            alert(error.message);
        }
    });
}
