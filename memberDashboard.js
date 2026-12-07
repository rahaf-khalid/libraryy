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
// Helper: قراءة وتحديث بيانات المستخدم بدقة من localStorage
// =====================================

function matchesCurrentMember(obj) {
    if (!obj || typeof obj !== "object") return false;
    const activeUser = (localStorage.getItem("user") || "").trim().toLowerCase();
    const activeEmail = (localStorage.getItem("userEmail") || localStorage.getItem("email") || "").trim().toLowerCase();

    const candidates = [
        obj.username,
        obj.name,
        obj.user,
        obj.fullName,
        obj.email
    ]
        .filter(Boolean)
        .map(v => String(v).trim().toLowerCase());

    if (activeUser && candidates.includes(activeUser)) return true;
    if (activeEmail && candidates.includes(activeEmail)) return true;
    return false;
}

function extractPasswordFromObj(obj) {
    if (!obj || typeof obj !== "object") return null;
    if (obj.password !== undefined && obj.password !== null && String(obj.password) !== "") {
        return String(obj.password);
    }
    if (obj.pass !== undefined && obj.pass !== null && String(obj.pass) !== "") {
        return String(obj.pass);
    }
    return null;
}

function getCurrentStoredPassword() {
    // 1. التحقق من currentUser أو loggedInUser
    const singleKeys = ["currentUser", "loggedInUser"];
    for (const key of singleKeys) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            if (parsed && typeof parsed === "object") {
                const p = extractPasswordFromObj(parsed);
                if (p !== null) return p;
            }
        } catch (e) {}
    }

    // 2. التحقق من مصفوفات المستخدمين في localStorage
    const listKeys = ["users", "members", "accounts"];
    for (const key of listKeys) {
        try {
            const list = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(list)) {
                const found = list.find(matchesCurrentMember);
                if (found) {
                    const p = extractPasswordFromObj(found);
                    if (p !== null) return p;
                }
            }
        } catch (e) {}
    }

    // 3. التحقق من مفتاح مستقل لو موجود
    const standalone = localStorage.getItem("memberPassword") || localStorage.getItem("password");
    if (standalone !== null && standalone !== "") {
        return String(standalone);
    }

    return null;
}

function saveNewPasswordEverywhere(newPassword) {
    localStorage.setItem("memberPassword", newPassword);
    localStorage.setItem("password", newPassword);

    const singleKeys = ["currentUser", "loggedInUser"];
    for (const key of singleKeys) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            if (parsed && typeof parsed === "object") {
                if ("password" in parsed || !("pass" in parsed)) {
                    parsed.password = newPassword;
                }
                if ("pass" in parsed) {
                    parsed.pass = newPassword;
                }
                localStorage.setItem(key, JSON.stringify(parsed));
            }
        } catch (e) {}
    }

    const listKeys = ["users", "members", "accounts"];
    for (const key of listKeys) {
        try {
            const list = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(list)) {
                const updated = list.map(item => {
                    if (matchesCurrentMember(item)) {
                        const copy = { ...item };
                        if ("password" in copy || !("pass" in copy)) {
                            copy.password = newPassword;
                        }
                        if ("pass" in copy) {
                            copy.pass = newPassword;
                        }
                        return copy;
                    }
                    return item;
                });
                localStorage.setItem(key, JSON.stringify(updated));
            }
        } catch (e) {}
    }
}


// =====================================
// Edit Profile + Phone Number
// =====================================

const nameInputEl = document.getElementById("name-input");
const phoneInputEl = document.getElementById("phone-input");
const profileMsgEl = document.getElementById("profile-msg");

(function loadSavedProfile() {
    const savedName = localStorage.getItem("user");
    const savedPhone = localStorage.getItem("userPhone");

    if (savedName) {
        document.getElementById("user-name").textContent = savedName;
        if (nameInputEl) nameInputEl.value = savedName;
    }

    if (savedPhone && phoneInputEl) {
        phoneInputEl.value = savedPhone;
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

    const singleKeys = ["currentUser", "loggedInUser"];
    for (const key of singleKeys) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            if (parsed && typeof parsed === "object") {
                if ("name" in parsed) parsed.name = newName;
                if ("username" in parsed) parsed.username = newName;
                if ("user" in parsed) parsed.user = newName;
                parsed.phone = newPhone;
                localStorage.setItem(key, JSON.stringify(parsed));
            }
        } catch (e) {}
    }

    const listKeys = ["users", "members", "accounts"];
    for (const key of listKeys) {
        try {
            const list = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(list)) {
                const updated = list.map(item => {
                    if (matchesCurrentMember(item)) {
                        const copy = { ...item, phone: newPhone };
                        if ("name" in copy) copy.name = newName;
                        if ("username" in copy) copy.username = newName;
                        if ("user" in copy) copy.user = newName;
                        return copy;
                    }
                    return item;
                });
                localStorage.setItem(key, JSON.stringify(updated));
            }
        } catch (e) {}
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
// Change Password (Strict Current Password Check + Min 6 chars)
// =====================================

document.getElementById("password-form").onsubmit = function (e) {
    e.preventDefault();

    const oldP = document.getElementById("old-pass").value;
    const newP = document.getElementById("new-pass").value;
    const confP = document.getElementById("confirm-pass").value;
    const passMsg = document.getElementById("pass-msg");

    const actualCurrentPassword = getCurrentStoredPassword();

    if (actualCurrentPassword === null) {
        passMsg.textContent = "Error: No stored password found for this account. Please log in again.";
        return;
    }

    if (oldP !== actualCurrentPassword) {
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

    saveNewPasswordEverywhere(newP);

    passMsg.textContent = "Password Changed and Saved!";
    this.reset();
};
