function change() {
    const container = document.querySelector('.main-container');
    if (container) {
        container.classList.toggle('active');
        clearData();
    }
}

function Signup(event) {
    event.preventDefault();

    const name = document.getElementById('user-name').value;
    const email = document.getElementById('user-mail').value;
    const password = document.getElementById('user-Pass').value;

    if (name === "" || email === "" || password === "") {
        alert("Please fill all boxes");
        return;
    }

    if (!email.includes("@") || !email.includes(".")) {
        alert("Please enter a valid email");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters");
        return;
    }

    if (localStorage.getItem(email)) {
        alert("This email already exists");
        return;
    }

    const userData = { name, email, password };
    localStorage.setItem(email, JSON.stringify(userData));

    alert("Account created successfully!");
    clearData();
}

function Login(event) {
    event.preventDefault();

    const email = document.getElementById('login-mail').value;
    const password = document.getElementById('login-Pass').value;

    if (email === "" || password === "") {
        alert("Please enter both email and password");
        return;
    }

    if (!email.includes("@") || !email.includes(".")) {
        alert("Invalid email");
        return;
    }

    const savedData = localStorage.getItem(email);

    if (savedData) {
        const user = JSON.parse(savedData);
         if (user.password === password) {
            alert("Logged in successfully");
            clearData();
            if (user.password === password) {
    // حفظ نوع المستخدم (member أو librarian)
            const role = document.querySelector('input[name="role"]:checked').value;
            localStorage.setItem("userRole", role);

            alert("Logged in successfully");
            clearData();
            window.location.href = "home.html";
        }
              window.location.href = "home.html";
        } else {
            alert("Incorrect password");
        }
    } else {
        alert("Account not found");
    }
}

function clearData() {
    document.getElementById('user-name').value = '';
    document.getElementById('user-mail').value = '';
    document.getElementById('user-Pass').value = '';
    document.getElementById('login-mail').value = '';
    document.getElementById('login-Pass').value = '';
}
