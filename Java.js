const USERS_KEY = "bluelock_users";
const SESSION_KEY = "bluelock_current_user";

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function redirectToWelcome() {
    setTimeout(() => {
        window.location.href = "Page2.html";
    }, 600);
}

const signupForm = document.getElementById("signup-form");
if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const username = document.getElementById("signup-username").value.trim();
        const email = document.getElementById("signup-email").value.trim().toLowerCase();
        const password = document.getElementById("signup-password").value;
        const msg = document.getElementById("signup-msg");

        const users = getUsers();
        if (users.some((u) => u.email === email)) {
            msg.classList.remove("ok");
            msg.textContent = "ERROR // EMAIL ALREADY REGISTERED";
            return;
        }

        const newUser = { username, email, password };
        users.push(newUser);
        saveUsers(users);
        localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));

        msg.classList.add("ok");
        msg.textContent = "REGISTERED // ENTERING FACILITY...";
        redirectToWelcome();
    });
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;
        const msg = document.getElementById("login-msg");

        const users = getUsers();
        const match = users.find((u) => u.email === email && u.password === password);

        if (!match) {
            msg.classList.remove("ok");
            msg.textContent = "ACCESS DENIED // WRONG EMAIL OR PASSWORD";
            return;
        }

        localStorage.setItem(SESSION_KEY, JSON.stringify(match));

        msg.classList.add("ok");
        msg.textContent = "ACCESS GRANTED // LOADING...";
        redirectToWelcome();
    });
}

const forgotForm = document.getElementById("forgot-form");
if (forgotForm) {
    forgotForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("forgot-email").value.trim().toLowerCase();
        const newPassword = document.getElementById("forgot-new-password").value;
        const confirmPassword = document.getElementById("forgot-confirm-password").value;
        const msg = document.getElementById("forgot-msg");

        if (newPassword !== confirmPassword) {
            msg.classList.remove("ok");
            msg.textContent = "ERROR // PASSWORDS DO NOT MATCH";
            return;
        }

        const users = getUsers();
        const userIndex = users.findIndex((u) => u.email === email);

        if (userIndex === -1) {
            msg.classList.remove("ok");
            msg.textContent = "ERROR // EMAIL NOT FOUND";
            return;
        }

        users[userIndex].password = newPassword;
        saveUsers(users);

        const currentSession = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
        if (currentSession && currentSession.email === email) {
            currentSession.password = newPassword;
            localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
        }

        msg.classList.add("ok");
        msg.textContent = "UPDATED // SWITCHING TO LOGIN...";
        forgotForm.reset();

        setTimeout(() => {
            const loginRadio = document.getElementById("mode-login");
            if (loginRadio) loginRadio.checked = true;
            msg.textContent = "";
        }, 900);
    });
}