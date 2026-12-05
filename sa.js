const FINE_PER_DAY = 2;

const user = localStorage.getItem("user") || "GUEST";

function parseDate(s) {
    return new Date(s + "T00:00:00");
}

function overdueDays(dueDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.floor((today - parseDate(dueDate)) / 86400000);
    return diff > 0 ? diff : 0;
}

function esc(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
}

document.getElementById("user").textContent = user;

let allLoans = [];
try {
    allLoans = JSON.parse(localStorage.getItem("myLoans")) || [];
} catch (e) {
    allLoans = [];
}

const myLoans = allLoans.filter(function (l) {
    return l && l.user === user && l.status === "Borrowed";
});

const hideBox = document.getElementById("hide");
const noBook = document.getElementById("noBook");

if (myLoans.length === 0) {
    hideBox.style.display = "none";
    noBook.style.display = "block";
} else {
    noBook.style.display = "none";
    hideBox.style.display = "block";
    hideBox.innerHTML = "";

    myLoans.forEach(function (loan) {
        const late = overdueDays(loan.dueDate);
        const fine = late * FINE_PER_DAY;

        const statusHTML = late > 0
            ? '<span style="color:#b00020;"><b>Overdue by ' + late + ' day(s) — Fine: $' + fine + '</b></span>'
            : '<span style="color:#2e5d34;"><b>On time</b></span>';

        hideBox.innerHTML +=
            '<div style="border-bottom:1px solid #B89336; padding:10px 0;">' +
            '<p><b>Book name: </b>' + esc(loan.title) +
            ' <button onclick="window.location.href=\'returns.html?loan=' + loan.id + '\'">return</button></p>' +
            '<p><b>Borrowing date: </b>' + loan.borrowedDate + '</p>' +
            '<p><b>Return date</b> <span style="color:#B89336; font-size:small;">(after 7 days)</span>: ' + loan.dueDate + '</p>' +
            '<p><b>Status: </b>' + statusHTML + '</p>' +
            '</div>';
    });
}