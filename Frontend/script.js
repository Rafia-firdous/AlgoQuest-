document.addEventListener("DOMContentLoaded", () => {

  function showMessage(elem, text, type = "success") {
    if (elem) {
      elem.textContent = text;
      elem.className = "form-message " + (type === "success" ? "success-message" : "error-message");
    } else {
      alert(text);
    }
  }

  // ---------- REGISTER ----------
  const registerForm = document.getElementById("registerForm");
  const registerMessage = document.getElementById("registerMessage");

  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("registerName").value.trim();
      const email = document.getElementById("registerEmail").value.trim().toLowerCase();
      const password = document.getElementById("registerPassword").value;

      if (!name || !email || !password) {
        showMessage(registerMessage, "Please fill all fields.", "error");
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();
        showMessage(registerMessage, data.message, data.success ? "success" : "error");

      } catch (err) {
        showMessage(registerMessage, "Error connecting to server", "error");
        console.error(err);
      }
    });
  }

  // ---------- LOGIN ----------
  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = (document.getElementById("loginEmail").value || "").trim().toLowerCase();
      const password = document.getElementById("loginPassword").value || "";

      if (!email || !password) {
        showMessage(loginMessage, "Enter email and password.", "error");
        return;
      }

      let users = JSON.parse(localStorage.getItem("users")) || [];
      let user = users.find(u => u.email === email && u.password === password);

      if (!user) {
        showMessage(loginMessage, "Invalid email or password.", "error");
        return;
      }

      if (!user.verified) {
        showMessage(loginMessage, "Please verify your email before login.", "error");
        return;
      }

      localStorage.setItem("activeUser", JSON.stringify(user));
      showMessage(loginMessage, `Welcome, ${user.name}! Redirecting...`, "success");
      setTimeout(() => window.location.href = "dashboard.html", 900);
    });
  }

  // ---------- FORGOT PASSWORD ----------
  const forgotForm = document.getElementById("forgotForm");
  const forgotMessage = document.getElementById("forgotMessage");
  const newPasswordField = document.getElementById("newPasswordField");
  const newPasswordInput = document.getElementById("newPassword");
  const forgotBtn = document.getElementById("forgotBtn");

  if (forgotForm) {
    forgotForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = (document.getElementById("forgotEmail").value || "").trim().toLowerCase();

      if (!email) {
        showMessage(forgotMessage, "Please enter your email.", "error");
        return;
      }

      let users = JSON.parse(localStorage.getItem("users")) || [];
      let idx = users.findIndex(u => u.email === email);

      if (idx === -1) {
        showMessage(forgotMessage, "No account found with that email.", "error");
        return;
      }

      if (newPasswordField && newPasswordField.classList.contains("hidden")) {
        showMessage(forgotMessage, "Reset link sent (simulation). Enter a new password below.", "success");
        newPasswordField.classList.remove("hidden");
        if (forgotBtn) forgotBtn.textContent = "Reset Password";
        return;
      }

      if (newPasswordInput) {
        const newPass = newPasswordInput.value.trim();
        if (!newPass) {
          showMessage(forgotMessage, "Please enter a new password.", "error");
          return;
        }
        users[idx].password = newPass;
        localStorage.setItem("users", JSON.stringify(users));
        showMessage(forgotMessage, "Password reset successful! Redirecting to login...", "success");
        setTimeout(() => window.location.href = "index.html", 1200);
      }
    });
  }

});
