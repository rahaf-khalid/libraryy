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
// Helper: إيجاد حساب المستخدم المخزن بالإيميل في localStorage
// =====================================

function findStoredAccount() {
    const activeName = (localStorage.getItem("user") || document.getElementById("user-name").textContent || "").trim().toLowerCase();
    const activeEmail = (localStorage.getItem("activeUserEmail") || localStorage.getItem("userEmail") || "").trim().toLowerCase();

    // 1. لو في إيميل محفوظ صراحةً
    if (activeEmail) {
        const raw = localStorage.getItem(activeEmail);
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.email && "password" in parsed) {
                    return { key: activeEmail, data: parsed };
                }
            } catch (e) {}
        }
    }

    // 2. البحث في كل مفاتيح localStorage عن حساب يطابق الاسم أو يكون الحساب الوحيد المسجل
    const allAccounts = [];
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.includes("@")) continue;
        try {
            const parsed = JSON.parse(localStorage.getItem(k));
            if (parsed && typeof parsed === "object" && "email" in parsed && "password" in parsed) {
                allAccounts.push({ key: k, data: parsed });
            }
        } catch (e) {}
    }

    if (activeName) {
        const byName = allAccounts.find(acc =>
            String(acc.data.name || "").trim().toLowerCase() === activeName
        );
        if (byName) {
            localStorage.setItem("activeUserEmail", byName.key);
            return byName;
        }
    }

    if (allAccounts.length === 1) {
        localStorage.setItem("activeUserEmail", allAccounts[0].key);
        return allAccounts[0];
    }

    return null;
}


// =====================================
// Edit Profile + Phone Number
// =====================================

const nameInputEl = document.getElementById("name-input");
const phoneInputEl = document.getElementById("phone-input");
const profileMsgEl = document.getElementById("profile-msg");

(function loadSavedProfile() {
    const acc = findStoredAccount();
    const savedName = localStorage.getItem("user") || (acc && acc.data.name) || "";
    const savedPhone = localStorage.getItem("userPhone") || (acc && acc.data.phone) || "";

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

    const acc = findStoredAccount();
    if (acc) {
        acc.data.name = newName;
        acc.data.phone = newPhone;
        localStorage.setItem(acc.key, JSON.stringify(acc.data));
        localStorage.setItem("activeUserEmail", acc.key);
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
// Change Password (تحقق صارم من الباسورد الحالي + 6 خانات + حفظ بالإيميل)
// =====================================

document.getElementById("password-form").onsubmit = function (e) {
    e.preventDefault();

    const oldP = document.getElementById("old-pass").value;
    const newP = document.getElementById("new-pass").value;
    const confP = document.getElementById("confirm-pass").value;
    const passMsg = document.getElementById("pass-msg");

    const acc = findStoredAccount();

    if (!acc) {
        passMsg.textContent = "Error: Account not found! Please sign up or log in first.";
        return;
    }

    if (oldP !== acc.data.password) {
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

    acc.data.password = newP;
    localStorage.setItem(acc.key, JSON.stringify(acc.data));
    localStorage.setItem("activeUserEmail", acc.key);

    passMsg.textContent = "Password Changed and Saved!";
    this.reset();
};
