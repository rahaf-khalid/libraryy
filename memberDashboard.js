// =====================================
// My Loans & Fines (تلقائي من myLoans)
// =====================================

const FINE_PER_DAY = 2;
const currentUser = localStorage.getItem("user") || "GUEST";
const userNameEl = document.getElementById("user-name");
if (userNameEl) {
    userNameEl.textContent = currentUser;
}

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
    if (!tbody) return;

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
// Helper: البحث عن أي حساب مسجل في localStorage
// =====================================

function getAllEmailAccounts() {
    const accounts = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        try {
            const parsed = JSON.parse(localStorage.getItem(key));
            if (parsed && typeof parsed === "object" && ("password" in parsed || "email" in parsed)) {
                accounts.push({ key: key, data: parsed });
            }
        } catch (e) {}
    }
    return accounts;
}

function findStoredAccount() {
    const activeName = (localStorage.getItem("user") || (userNameEl ? userNameEl.textContent : "") || "").trim().toLowerCase();
    const activeEmail = (localStorage.getItem("activeUserEmail") || localStorage.getItem("userEmail") || "").trim().toLowerCase();
    const allAccounts = getAllEmailAccounts();

    if (activeEmail) {
        const exact = allAccounts.find(acc =>
            String(acc.data.email || acc.key).trim().toLowerCase() === activeEmail
        );
        if (exact) return exact;
    }

    if (activeName && activeName !== "guest" && activeName !== "member") {
        const byName = allAccounts.find(acc =>
            String(acc.data.name || "").trim().toLowerCase() === activeName
        );
        if (byName) {
            localStorage.setItem("activeUserEmail", byName.key);
            return byName;
        }
    }

    if (allAccounts.length > 0) {
        const lastAcc = allAccounts[allAccounts.length - 1];
        localStorage.setItem("activeUserEmail", lastAcc.key);
        return lastAcc;
    }

    return null;
}


// =====================================
// Edit Profile + Phone Number
// =====================================

const nameInputEl = document.getElementById("name-input");
const phoneInputEl = document.getElementById("phone-input");
const profileMsgEl = document.getElementById("profile-msg");
const profileFormEl = document.getElementById("profile-form");

(function loadSavedProfile() {
    const acc = findStoredAccount();
    const savedName = localStorage.getItem("user") || (acc && acc.data.name) || "";
    const savedPhone = localStorage.getItem("userPhone") || (acc && acc.data.phone) || "";

    if (savedName && savedName !== "GUEST") {
        if (userNameEl) userNameEl.textContent = savedName;
        if (nameInputEl) nameInputEl.value = savedName;
    }

    if (savedPhone && phoneInputEl) {
        phoneInputEl.value = savedPhone;
    }
})();

if (profileFormEl) {
    profileFormEl.addEventListener("submit", function (e) {
        e.preventDefault();

        const newName = nameInputEl ? nameInputEl.value.trim() : "";
        const newPhone = phoneInputEl ? phoneInputEl.value.trim() : "";

        if (!newName) {
            if (profileMsgEl) profileMsgEl.textContent = "Please enter a valid display name.";
            return;
        }

        if (newPhone !== "") {
            const phoneRegex = /^[0-9+\-\s]{7,15}$/;
            if (!phoneRegex.test(newPhone)) {
                if (profileMsgEl) profileMsgEl.textContent = "Please enter a valid phone number (7 to 15 digits).";
                return;
            }
        }

        const oldName = localStorage.getItem("user");
        if (userNameEl) userNameEl.textContent = newName;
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

        if (profileMsgEl) {
            profileMsgEl.textContent = newPhone
                ? "Profile Updated! Phone: " + newPhone
                : "Profile Updated!";
        }
    });
}


// =====================================
// Change Password (تحقق من الباسورد الحالي + 6 خانات + حفظ في localStorage)
// =====================================

const passwordFormEl = document.getElementById("password-form");

if (passwordFormEl) {
    passwordFormEl.addEventListener("submit", function (e) {
        e.preventDefault();

        const oldP = document.getElementById("old-pass").value;
        const newP = document.getElementById("new-pass").value;
        const confP = document.getElementById("confirm-pass").value;
        const passMsg = document.getElementById("pass-msg");

        let acc = findStoredAccount();

        // لو مفيش حساب متخزن أصلاً في localStorage، نعمل سجل افتراضي للمستخدم الحالي
        if (!acc) {
            const fallbackEmail = (localStorage.getItem("activeUserEmail") || "member@aurelia.local").trim().toLowerCase();
            const fallbackName = (localStorage.getItem("user") && localStorage.getItem("user") !== "GUEST")
                ? localStorage.getItem("user")
                : "Member";

            const newAccData = {
                name: fallbackName,
                email: fallbackEmail,
                password: oldP
            };
            localStorage.setItem(fallbackEmail, JSON.stringify(newAccData));
            localStorage.setItem("activeUserEmail", fallbackEmail);
            acc = { key: fallbackEmail, data: newAccData };
        }

        const storedPass = String(acc.data.password || "");

        // لو في باسوورد متسجل مسبقاً لازم يطابقه بالظبط
        if (storedPass !== "" && oldP !== storedPass) {
            if (passMsg) {
                passMsg.textContent = "Error: Current password is incorrect!";
            }
            return;
        }

        // لو مفيش باسوورد متسجل مسبقاً، لازم الباسورد الحالي يكون 6 خانات أو أكتر
        if (storedPass === "" && oldP.length < 6) {
            if (passMsg) {
                passMsg.textContent = "Error: Current password must be at least 6 characters!";
            }
            return;
        }

        if (newP.length < 6) {
            if (passMsg) {
                passMsg.textContent = "Error: New password must be at least 6 characters long!";
            }
            return;
        }

        if (newP !== confP) {
            if (passMsg) {
                passMsg.textContent = "Error: New password and confirmation do not match!";
            }
            return;
        }

        acc.data.password = newP;
        if (!acc.data.email) {
            acc.data.email = acc.key;
        }
        localStorage.setItem(acc.key, JSON.stringify(acc.data));
        localStorage.setItem("activeUserEmail", acc.key);

        if (passMsg) {
            passMsg.textContent = "Password Changed and Saved!";
        }
        this.reset();
    });
}
