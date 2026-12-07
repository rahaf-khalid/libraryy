// =====================================
// My Loans & Fines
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

    if (activeEl) activeEl.textContent = activeCount;
    if (overdueEl) overdueEl.textContent = overdueCount;
    if (totalFineEl) totalFineEl.textContent = "$" + (unpaidTotal + paidTotal);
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
// Helper: إيجاد وتحديث الحساب في localStorage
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
// UML Activity Diagram Flow:
// 1. Open Member Dashboard
// 2. Edit Display Name? (YES -> Enter New Display Name | NO -> Skip)
// 3. Change Password? (YES -> Enter Current, New And Confirm Password | NO -> Skip)
// 4. Click Save -> Validate Changes -> Valid?
//    - YES -> Update Name / Password -> Display Confirmation
//    - NO  -> Display Error Message
// =====================================

const editNameToggleEl = document.getElementById("edit-name-toggle");
const nameFieldsEl = document.getElementById("name-fields");
const nameInputEl = document.getElementById("name-input");
const phoneInputEl = document.getElementById("phone-input");

const changePassToggleEl = document.getElementById("change-pass-toggle");
const passwordFieldsEl = document.getElementById("password-fields");

const accountFormEl = document.getElementById("account-form");
const accountMsgEl = document.getElementById("account-msg");

// تحميل البيانات المحفوظة عند فتح الداشبورد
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

// Decision 1: Edit Display Name? (YES / NO)
if (editNameToggleEl && nameFieldsEl) {
    editNameToggleEl.addEventListener("change", function () {
        nameFieldsEl.style.display = this.checked ? "block" : "none";
        if (this.checked && nameInputEl && !nameInputEl.value) {
            const currentDisplayed = localStorage.getItem("user") || "";
            if (currentDisplayed && currentDisplayed !== "GUEST") {
                nameInputEl.value = currentDisplayed;
            }
        }
    });
}

// Decision 2: Change Password? (YES / NO)
if (changePassToggleEl && passwordFieldsEl) {
    changePassToggleEl.addEventListener("change", function () {
        passwordFieldsEl.style.display = this.checked ? "block" : "none";
        if (!this.checked) {
            document.getElementById("old-pass").value = "";
            document.getElementById("new-pass").value = "";
            document.getElementById("confirm-pass").value = "";
        }
    });
}

// Validate Changes
function validateChanges(wantsNameEdit, newName, newPhone, wantsPasswordChange) {
    if (newPhone !== "") {
        const phoneRegex = /^[0-9+\-\s]{7,15}$/;
        if (!phoneRegex.test(newPhone)) {
            return "Error: Please enter a valid phone number (7 to 15 digits).";
        }
    }

    if (wantsNameEdit && !newName) {
        return "Error: New display name cannot be empty.";
    }

    if (wantsPasswordChange) {
        const oldP = document.getElementById("old-pass").value;
        const newP = document.getElementById("new-pass").value;
        const confP = document.getElementById("confirm-pass").value;

        const acc = findStoredAccount();
        const storedPass = acc ? String(acc.data.password || "") : "";

        if (storedPass !== "" && oldP !== storedPass) {
            return "Error: Current password is incorrect!";
        }

        if (storedPass === "" && oldP.length < 6) {
            return "Error: Current password must be at least 6 characters!";
        }

        if (newP.length < 6) {
            return "Error: New password must be at least 6 characters long!";
        }

        if (newP !== confP) {
            return "Error: New password and confirmation do not match!";
        }
    }

    return null;
}

// Click Save
if (accountFormEl) {
    accountFormEl.addEventListener("submit", function (e) {
        e.preventDefault();

        const wantsNameEdit = editNameToggleEl ? editNameToggleEl.checked : false;
        const newName = nameInputEl ? nameInputEl.value.trim() : "";
        const newPhone = phoneInputEl ? phoneInputEl.value.trim() : "";
        const wantsPasswordChange = changePassToggleEl ? changePassToggleEl.checked : false;

        // Validate Changes -> Valid?
        const errorMsg = validateChanges(wantsNameEdit, newName, newPhone, wantsPasswordChange);

        // NO -> Display Error Message
        if (errorMsg) {
            if (accountMsgEl) {
                accountMsgEl.textContent = errorMsg;
            }
            return;
        }

        // YES -> Update Name / Password (and Phone)
        let acc = findStoredAccount();
        const oldName = localStorage.getItem("user");

        if (!acc && (wantsNameEdit || wantsPasswordChange || newPhone !== "")) {
            const fallbackEmail = (localStorage.getItem("activeUserEmail") || "member@aurelia.local").trim().toLowerCase();
            const fallbackName = (wantsNameEdit && newName) ? newName : (oldName && oldName !== "GUEST" ? oldName : "Member");
            acc = {
                key: fallbackEmail,
                data: { name: fallbackName, email: fallbackEmail, password: "" }
            };
        }

        if (wantsNameEdit && newName) {
            if (userNameEl) userNameEl.textContent = newName;
            localStorage.setItem("user", newName);

            if (acc) {
                acc.data.name = newName;
            }

            if (oldName && oldName !== newName) {
                try {
                    const loans = JSON.parse(localStorage.getItem("myLoans")) || [];
                    const updatedLoans = loans.map(l => (l && l.user === oldName ? { ...l, user: newName } : l));
                    localStorage.setItem("myLoans", JSON.stringify(updatedLoans));
                } catch (e) {}
            }
        }

        localStorage.setItem("userPhone", newPhone);
        if (acc) {
            acc.data.phone = newPhone;
        }

        if (wantsPasswordChange && acc) {
            const newP = document.getElementById("new-pass").value;
            acc.data.password = newP;
            if (!acc.data.email) acc.data.email = acc.key;
        }

        if (acc) {
            localStorage.setItem(acc.key, JSON.stringify(acc.data));
            localStorage.setItem("activeUserEmail", acc.key);
        }

        // Display Confirmation
        if (accountMsgEl) {
            if (wantsNameEdit && wantsPasswordChange) {
                accountMsgEl.textContent = "Confirmed: Display name and password updated successfully!";
            } else if (wantsNameEdit) {
                accountMsgEl.textContent = "Confirmed: Display name updated successfully!";
            } else if (wantsPasswordChange) {
                accountMsgEl.textContent = "Confirmed: Password updated successfully!";
            } else {
                accountMsgEl.textContent = "Confirmed: Profile saved successfully!";
            }
        }

        // إعادة ضبط التبديلات بعد الحفظ
        if (editNameToggleEl) {
            editNameToggleEl.checked = false;
            nameFieldsEl.style.display = "none";
        }
        if (changePassToggleEl) {
            document.getElementById("old-pass").value = "";
            document.getElementById("new-pass").value = "";
            document.getElementById("confirm-pass").value = "";
            changePassToggleEl.checked = false;
            passwordFieldsEl.style.display = "none";
        }
    });
}
