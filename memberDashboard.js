// =====================================
// My Loans & Fines (تلقائي من myLoans)
// =====================================

const FINE_PER_DAY = 2;
const currentUser = localStorage.getItem("user") || "GUEST";
document.getElementById("user-name").textContent = currentUser;

function esc(s) {
    const d = document.createElement("div");
    d.textContent = (s === undefined || s === null) ? "" : s;
    return d.innerHTML;
}

function parseDate(s) {
    return new Date(s + "T00:00:00");
}

function daysBetween(fromStr, toDate) {
    const from = parseDate(fromStr);
    const to = new Date(toDate);
    to.setHours(0, 0, 0, 0);
    return Math.floor((to - from) / 86400000);
}

function getMyLoans() {
    try {
        const all = JSON.parse(localStorage.getItem("myLoans")) || [];
        return all.filter(function (l) {
            return l && l.user === currentUser && l.dueDate;
        });
    } catch (e) {
        return [];
    }
}

function showMyLoans() {
    const loans = getMyLoans().slice().reverse();
    const tbody = document.getElementById("loans-body");

    let activeCount = 0;
    let overdueCount = 0;
    let unpaidTotal = 0;
    let paidTotal = 0;
    let html = "";

    loans.forEach(function (l) {
        let statusHTML = "";
        let fineHTML = "$0";
        let actionHTML = "—";

        if (l.status === "Borrowed") {
            activeCount++;
            const late = Math.max(0, daysBetween(l.dueDate, new Date()));

            if (late > 0) {
                overdueCount++;
                const fine = late * FINE_PER_DAY;
                unpaidTotal += fine;
                statusHTML = '<span class="badge-late">Expired — overdue by ' + late + ' day(s)</span>';
                fineHTML = '<span class="badge-late">$' + fine + ' (unpaid)</span>';
            } else {
                const left = Math.max(0, -daysBetween(l.dueDate, new Date()));
                statusHTML = '<span class="badge-ok">Active — ' + left + ' day(s) left</span>';
            }

            actionHTML = '<a href="returns.html" class="return-link">Return</a>';
        } else if (l.status === "Returned") {
            const fine = l.fine || 0;

            if (fine > 0) {
                paidTotal += fine;
                const lateDays = Math.round(fine / FINE_PER_DAY);
                statusHTML = '<span class="badge-late">Returned late (' + lateDays + ' day(s))</span>';
                fineHTML = '<span class="badge-ok">$' + fine + ' (paid)</span>';
            } else {
                statusHTML = '<span class="badge-ok">Returned on time</span>';
            }
        }

        html +=
            '<tr>' +
            '<td>' + esc(l.title) + '</td>' +
            '<td>' + esc(l.borrowedDate) + '</td>' +
            '<td>' + esc(l.dueDate) + '</td>' +
            '<td>' + statusHTML + '</td>' +
            '<td>' + fineHTML + '</td>' +
            '<td>' + actionHTML + '</td>' +
            '</tr>';
    });

    if (html === "") {
        html = '<tr><td colspan="6" style="text-align:center;">No loans yet.</td></tr>';
    }

    tbody.innerHTML = html;

    const activeEl = document.getElementById("active-count");
    const overdueEl = document.getElementById("overdue-count");
    const totalFineEl = document.getElementById("total-fine");
    const finesSummaryEl = document.getElementById("fines-summary");

    if (activeEl) activeEl.textContent = activeCount;
    if (overdueEl) overdueEl.textContent = overdueCount;
    if (totalFineEl) totalFineEl.textContent = "$" + (unpaidTotal + paidTotal);
    if (finesSummaryEl) {
        finesSummaryEl.textContent =
            "Unpaid fines: $" + unpaidTotal + "   |   Paid fines: $" + paidTotal;
    }
}

showMyLoans();

window.addEventListener("storage", function (e) {
    if (e.key === "myLoans") showMyLoans();
});

document.addEventListener("visibilitychange", function () {
    if (!document.hidden) showMyLoans();
});

window.addEventListener("pageshow", showMyLoans);


// =====================================
// Helper: قراءة وتحديث بيانات المستخدم في localStorage
// =====================================

function getActiveUserRecord() {
    const activeName = localStorage.getItem("user") || document.getElementById("user-name").textContent.trim();

    try {
        const currObj = JSON.parse(localStorage.getItem("currentUser"));
        if (currObj && typeof currObj === "object") {
            return { source: "currentUser", data: currObj };
        }
    } catch (e) {}

    try {
        const users = JSON.parse(localStorage.getItem("users"));
        if (Array.isArray(users)) {
            const idx = users.findIndex(u =>
                u && (u.username === activeName || u.name === activeName || u.user === activeName)
            );
            if (idx !== -1) {
                return { source: "users", usersList: users, index: idx, data: users[idx] };
            }
        }
    } catch (e) {}

    return { source: "standalone", data: {} };
}

function getInitialPassword() {
    const rec = getActiveUserRecord();
    if (rec.data && rec.data.password) {
        return String(rec.data.password);
    }
    return localStorage.getItem("memberPassword") || "123456";
}

function persistPassword(newPassword) {
    localStorage.setItem("memberPassword", newPassword);

    const rec = getActiveUserRecord();

    if (rec.source === "currentUser") {
        rec.data.password = newPassword;
        localStorage.setItem("currentUser", JSON.stringify(rec.data));
    } else if (rec.source === "users") {
        rec.usersList[rec.index].password = newPassword;
        localStorage.setItem("users", JSON.stringify(rec.usersList));
    }

    try {
        const users = JSON.parse(localStorage.getItem("users"));
        const activeName = localStorage.getItem("user");
        if (Array.isArray(users) && activeName) {
            const updated = users.map(u => {
                if (u && (u.username === activeName || u.name === activeName || u.user === activeName)) {
                    return { ...u, password: newPassword };
                }
                return u;
            });
            localStorage.setItem("users", JSON.stringify(updated));
        }
    } catch (e) {}
}

let savedPassword = getInitialPassword();


// =====================================
// Edit Profile + Phone Number
// =====================================

const nameInputEl = document.getElementById("name-input");
const phoneInputEl = document.getElementById("phone-input");
const profileMsgEl = document.getElementById("profile-msg");

(function loadSavedProfile() {
    const savedName = localStorage.getItem("user");
    const savedPhone = localStorage.getItem("userPhone");
    const rec = getActiveUserRecord();

    if (savedName) {
        document.getElementById("user-name").textContent = savedName;
        if (nameInputEl) nameInputEl.value = savedName;
    }

    if (savedPhone && phoneInputEl) {
        phoneInputEl.value = savedPhone;
    } else if (rec.data && rec.data.phone && phoneInputEl) {
        phoneInputEl.value = rec.data.phone;
    }
})();

document.getElementById("profile-form").onsubmit = function (e) {
    e.preventDefault();

    const newName = nameInputEl.value.trim();
    const newPhone = phoneInputEl ? phoneInputEl.value.trim() : "";

    if (!newName) {
        profileMsgEl.textContent = "Please enter a valid display name.";
        return;
    }

    if (newPhone !== "") {
        const phoneRegex = /^[0-9+\-\s]{7,15}$/;
        if (!phoneRegex.test(newPhone)) {
            profileMsgEl.textContent = "Please enter a valid phone number (7 to 15 digits).";
            return;
        }
    }

    const oldName = localStorage.getItem("user");
    document.getElementById("user-name").textContent = newName;
    localStorage.setItem("user", newName);
    localStorage.setItem("userPhone", newPhone);

    const rec = getActiveUserRecord();
    if (rec.source === "currentUser") {
        rec.data.name = newName;
        rec.data.username = newName;
        rec.data.phone = newPhone;
        localStorage.setItem("currentUser", JSON.stringify(rec.data));
    } else if (rec.source === "users") {
        rec.usersList[rec.index].name = newName;
        rec.usersList[rec.index].username = newName;
        rec.usersList[rec.index].phone = newPhone;
        localStorage.setItem("users", JSON.stringify(rec.usersList));
    }

    if (oldName && oldName !== newName) {
        try {
            const loans = JSON.parse(localStorage.getItem("myLoans")) || [];
            const updatedLoans = loans.map(l => (l && l.user === oldName ? { ...l, user: newName } : l));
            localStorage.setItem("myLoans", JSON.stringify(updatedLoans));
        } catch (e) {}
    }

    profileMsgEl.textContent = newPhone
        ? `Profile Updated! Phone: ${newPhone}`
        : "Profile Updated!";
};


// =====================================
// Change Password (Min 6 characters + localStorage)
// =====================================

document.getElementById("password-form").onsubmit = function (e) {
    e.preventDefault();

    const oldP = document.getElementById("old-pass").value;
    const newP = document.getElementById("new-pass").value;
    const confP = document.getElementById("confirm-pass").value;
    const passMsg = document.getElementById("pass-msg");

    if (oldP !== savedPassword) {
        passMsg.textContent = "Error: Current password is incorrect!";
        return;
    }

    if (newP.length < 6) {
        passMsg.textContent = "Error: New password must be at least 6 characters long!";
        return;
    }

    if (newP !== confP) {
        passMsg.textContent = "Error: New password and confirmation do not match!";
        return;
    }

    savedPassword = newP;
    persistPassword(newP);

    passMsg.textContent = "Password Changed and Saved!";
    this.reset();
};
