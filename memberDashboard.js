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
    const loans = getMyLoans().slice().reverse(); // الأحدث أولاً
    const tbody = document.getElementById("loans-body");

    let unpaidTotal = 0;
    let paidTotal = 0;
    let html = "";

    loans.forEach(function (l) {
        let statusHTML = "";
        let fineHTML = "$0";
        let returnedText = "—";

        if (l.status === "Borrowed") {
            // لسه مستعار
            const late = Math.max(0, daysBetween(l.dueDate, new Date()));

            if (late > 0) {
                const fine = late * FINE_PER_DAY;
                unpaidTotal += fine;
                statusHTML = '<span style="color:#b00020;"><b>Expired — overdue by ' + late + ' day(s)</b></span>';
                fineHTML = '<span style="color:#b00020;">$' + fine + ' (unpaid)</span>';
            } else {
                const left = Math.max(0, -daysBetween(l.dueDate, new Date()));
                statusHTML = '<span style="color:#2e5d34;"><b>Active — ' + left + ' day(s) left</b></span>';
            }

        } else if (l.status === "Returned") {
            // اترجع
            returnedText = esc(l.returnDate);
            const fine = l.fine || 0;

            if (fine > 0) {
                paidTotal += fine;
                const lateDays = Math.round(fine / FINE_PER_DAY);
                statusHTML = '<span style="color:#b36b00;"><b>Returned late (' + lateDays + ' day(s))</b></span>';
                fineHTML = '<span style="color:#2e5d34;">$' + fine + ' (paid)</span>';
            } else {
                statusHTML = '<span style="color:#2e5d34;"><b>Returned on time</b></span>';
            }
        }

        const td = 'style="border:1px solid #B89336; padding:8px;"';

        html +=
            '<tr>' +
            '<td ' + td + '>' + esc(l.title) + '</td>' +
            '<td ' + td + '>' + esc(l.borrowedDate) + '</td>' +
            '<td ' + td + '>' + esc(l.dueDate) + '</td>' +
            '<td ' + td + '>' + returnedText + '</td>' +
            '<td ' + td + '>' + statusHTML + '</td>' +
            '<td ' + td + '>' + fineHTML + '</td>' +
            '</tr>';
    });

    if (html === "") {
        html = '<tr><td colspan="6" style="border:1px solid #B89336; padding:8px; text-align:center;">No loans yet.</td></tr>';
    }

    tbody.innerHTML = html;

    document.getElementById("fines-summary").textContent =
        "Unpaid fines: $" + unpaidTotal + "   |   Paid fines: $" + paidTotal;
}

showMyLoans();

// تحديث تلقائي لما يحصل استعارة أو إرجاع في تبويب تاني، أو لما ترجعي للصفحة
window.addEventListener("storage", function (e) {
    if (e.key === "myLoans") showMyLoans();
});

document.addEventListener("visibilitychange", function () {
    if (!document.hidden) showMyLoans();
});

window.addEventListener("pageshow", showMyLoans);


// =====================================
// Calculate Fines (يدوي)
// =====================================

let savedPassword = "123";
document.getElementById("fine-form").onsubmit = function (e) {
    e.preventDefault();
    let due = new Date(document.getElementById("due-date").value);
    let ret = new Date(document.getElementById("return-date").value);
    let days = Math.round((ret - due) / (1000 * 60 * 60 * 24));

    if (days > 0) {
        document.getElementById("fine-msg").textContent =
            "Overdue: " + days + " days. Fine = $" + (days * FINE_PER_DAY);
    } else {
        document.getElementById("fine-msg").textContent = "On Time! No Fine.";
    }
};


// =====================================
// Edit Profile
// =====================================

document.getElementById("profile-form").onsubmit = function (e) {
    e.preventDefault();
    let newName = document.getElementById("name-input").value;
    document.getElementById("user-name").textContent = newName;
    document.getElementById("profile-msg").textContent = "Profile Updated!";
};


// =====================================
// Change Password
// =====================================

document.getElementById("password-form").onsubmit = function (e) {
    e.preventDefault();
    let oldP = document.getElementById("old-pass").value;
    let newP = document.getElementById("new-pass").value;
    let confP = document.getElementById("confirm-pass").value;

    if (oldP === savedPassword && newP === confP) {
        savedPassword = newP;
        document.getElementById("pass-msg").textContent = "Password Changed!";
        this.reset();
    } else {
        document.getElementById("pass-msg").textContent = "Error: Wrong password or does not match!";
    }
};