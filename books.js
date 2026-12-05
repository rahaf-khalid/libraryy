// =====================================
// 0. ERROR BANNER (يظهر شريط أحمر لو في خطأ)
// =====================================

window.addEventListener("error", function (e) {
    const d = document.createElement("div");
    d.style.cssText =
        "position:fixed;top:0;left:0;right:0;background:#b00020;color:#fff;" +
        "padding:10px;z-index:99999;font-family:Arial,sans-serif;font-size:14px;";
    d.textContent = "JS error: " + e.message + " (line " + e.lineno + ")";
    document.body.appendChild(d);
});


// =====================================
// 1. DEFAULT BOOKS
// =====================================

const defaultBooks = [
    { title: "الخيول البطيئة", author: "مروقة أحمد", category: "spy", categoryName: "جاسوسية", image: "book_1_ 1.jpeg", available: true },
    { title: "أرسس", author: "أحمد آل حمدان", category: "mystery", categoryName: "غموض", image: "book_1_ 2.jpeg", available: true },
    { title: "مكتبة الأسرار", author: "كيرك باريت", category: "mystery", categoryName: "غموض", image: "book_1_ 3.jpeg", available: false },
    { title: "أرسس 2", author: "أحمد آل حمدان", category: "mystery", categoryName: "غموض", image: "book_1_ 4.jpeg", available: true },
    { title: "أمينة المكتبة الجاسوسة", author: "ماديلين مارتن", category: "spy", categoryName: "جاسوسية", image: "book_1_ 5.jpeg", available: true },
    { title: "Harry Potter and the Philosopher's Stone", author: "J. K. Rowling", category: "harry", categoryName: "هاري بوتر", image: "book_2_ 6.jpeg", available: true },
    { title: "Harry Potter", author: "J. K. Rowling", category: "harry", categoryName: "هاري بوتر", image: "book_2_ 7.jpeg", available: true },
    { title: "Harry Potter", author: "J. K. Rowling", category: "harry", categoryName: "هاري بوتر", image: "book_2_ 8.jpeg", available: false },
    { title: "Harry Potter", author: "J. K. Rowling", category: "harry", categoryName: "هاري بوتر", image: "book_2_ 9.jpeg", available: true },
    { title: "Harry Potter", author: "J. K. Rowling", category: "harry", categoryName: "هاري بوتر", image: "book_2_ 10.jpeg", available: true },
    { title: "أماريتا", author: "عمرو عبد الحميد", category: "mystery", categoryName: "غموض", image: "book_3_ 11.jpeg", available: true },
    { title: "أرض زيكولا", author: "عمرو عبد الحميد", category: "mystery", categoryName: "غموض", image: "book_3_ 12.jpeg", available: true },
    { title: "أرض زيكولا 2", author: "عمرو عبد الحميد", category: "mystery", categoryName: "غموض", image: "book_3_ 13.jpeg", available: false },
    { title: "قواعد جارتين", author: "عمرو عبد الحميد", category: "mystery", categoryName: "غموض", image: "book_3_ 14.jpeg", available: true },
    { title: "دقات الشامو", author: "عمرو عبد الحميد", category: "mystery", categoryName: "غموض", image: "book_3_ 15.jpeg", available: true },
    { title: "ما لا نبوح به", author: "ساندرا سراج", category: "romance", categoryName: "رومانسية", image: "book_romance.jpeg", available: true },
    { title: "انا في انتظارك", author: "لينا التابلسي", category: "romance", categoryName: "رومانسية", image: "book1 (1).jpeg", available: true },
    { title: "في قلبي انثى عبرية", author: "خولة حمدي", category: "romance", categoryName: "رومانسية", image: "book1 (2).jpeg", available: true },
    { title: "هيبتا", author: "محمد الصادق", category: "romance", categoryName: "رومانسية", image: "book1 (3).jpeg", available: true },
    { title: "ثاني اكسيد الحب", author: "فتى سلامة", category: "romance", categoryName: "رومانسية", image: "book1 (4).jpeg", available: true }
];


// =====================================
// 2. SHARED STORAGE (books + loans)
// =====================================

const LOAN_DAYS = 7;

function getBooks() {
    try {
        const saved = JSON.parse(localStorage.getItem("books"));
        if (Array.isArray(saved) && saved.length > 0) {
            return saved;
        }
    } catch (e) {}

    localStorage.setItem("books", JSON.stringify(defaultBooks));
    return defaultBooks;
}

function saveBooks(booksList) {
    localStorage.setItem("books", JSON.stringify(booksList));
}
function getLoans() {
    try {
        return JSON.parse(localStorage.getItem("myLoans")) || [];
    } catch (e) {
        return [];
    }
}

function saveLoans(loans) {
    localStorage.setItem("myLoans", JSON.stringify(loans));
}

function toDateStr(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

let books = getBooks();


// =====================================
// 3. CATEGORIES DATA
// =====================================

const categories = [
    { id: "spy", name: "Spy", icon: "🕵️", description: "Spy Stories" },
    { id: "mystery", name: "Mystery", icon: "🔍", description: "Mystery Stories" },
    { id: "harry", name: "Harry Potter", icon: "🪄", description: "Magic & Fantasy" },
    { id: "romance", name: "Romance", icon: "❤️", description: "Romantic Stories" }
];


// =====================================
// 4. GENERAL VARIABLES
// =====================================

let activeCategory = "all";

const categoryLabels = {
    all: "All Books",
    spy: "Spy Books",
    mystery: "Mystery Books",
    harry: "Harry Potter",
    romance: "Romance Books"
};


// =====================================
// 5. MOBILE MENU
// =====================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("open");
    });
}


// =====================================
// 6. CATEGORIES PAGE
// =====================================

const categoryGrid = document.getElementById("categoryGrid");

if (categoryGrid) {

    const categorySearch = document.getElementById("categorySearch");
    const clearCategorySearch = document.getElementById("clearCategorySearch");
    const noCategories = document.getElementById("noCategories");

    function renderCategories() {

        const query = categorySearch.value.trim().toLowerCase();

        const filteredCategories = categories.filter(function (category) {
            return (
                category.name.toLowerCase().includes(query) ||
                category.description.toLowerCase().includes(query)
            );
        });

        categoryGrid.innerHTML = "";

        if (filteredCategories.length === 0) {
            noCategories.hidden = false;
            return;
        }

        noCategories.hidden = true;

        filteredCategories.forEach(function (category) {

            const count = books.filter(function (book) {
                return book.category === category.id;
            }).length;

            const card = document.createElement("button");
            card.type = "button";
            card.className = "category-card";
            card.dataset.category = category.id;

            const icon = document.createElement("span");
            icon.className = "category-icon";
            icon.textContent = category.icon;

            const name = document.createElement("span");
            name.className = "category-name";
            name.textContent = category.name;

            const description = document.createElement("small");
            description.textContent = count + (count === 1 ? " Book" : " Books");

            card.append(icon, name, description);
            categoryGrid.appendChild(card);
        });
    }

    categorySearch.addEventListener("input", renderCategories);

    clearCategorySearch.addEventListener("click", function () {
        categorySearch.value = "";
        renderCategories();
        categorySearch.focus();
    });

    categoryGrid.addEventListener("click", function (event) {
        const card = event.target.closest(".category-card");
        if (!card) return;
        window.location.href =
            "books.html?category=" + encodeURIComponent(card.dataset.category);
    });

    renderCategories();
    window.addEventListener("storage", function (event) {
        if (event.key === "books") {
            books = getBooks();
            renderCategories();
        }
    });
}


// =====================================
// 7. BOOKS PAGE
// =====================================

const bookGrid = document.getElementById("bookGrid");

if (bookGrid) {

    const bookSearch = document.getElementById("bookSearch");
    const clearBookSearch = document.getElementById("clearBookSearch");
    const resultsTitle = document.getElementById("resultsTitle");
    const resultsCount = document.getElementById("resultsCount");
    const emptyState = document.getElementById("emptyState");
    const categoryFilters = document.getElementById("categoryFilters");

    // لو دخلتي من تصنيف يتفلتر، لو دخلتي مباشرة يعرض كل الكتب
    const urlParams = new URLSearchParams(window.location.search);
    const selectedCategory = urlParams.get("category");

    if (categories.some(function (category) {
        return category.id === selectedCategory;
    })) {
        activeCategory = selectedCategory;
    }

    function renderCategoryFilters() {

        categoryFilters.innerHTML = "";

        const allButton = document.createElement("button");
        allButton.type = "button";
        allButton.className = "category-card" + (activeCategory === "all" ? " selected" : "");
        allButton.dataset.category = "all";
        allButton.innerHTML =
            '<span class="category-icon">📚</span>' +
            '<span class="category-name">All Books</span>';
        categoryFilters.appendChild(allButton);

        categories.forEach(function (category) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "category-card" + (activeCategory === category.id ? " selected" : "");
            button.dataset.category = category.id;
            button.innerHTML =
                '<span class="category-icon">' + category.icon + '</span>' +
                '<span class="category-name">' + category.name + '</span>';
            categoryFilters.appendChild(button);
        });
    }

    function renderBooks() {

        const query = bookSearch.value.trim().toLowerCase();

        const filteredBooks = books.filter(function (book) {
            const matchesCategory = activeCategory === "all" || book.category === activeCategory;
            const searchableText = (book.title + " " + book.author).toLowerCase();
            return matchesCategory && searchableText.includes(query);
        });

        resultsTitle.textContent = categoryLabels[activeCategory];
        resultsCount.textContent = "Number of books: " + filteredBooks.length;

        bookGrid.innerHTML = "";

        if (filteredBooks.length === 0) {
            emptyState.hidden = false;
            return;
        }

        emptyState.hidden = true;

        filteredBooks.forEach(function (book) {

            const bookIndex = books.indexOf(book);

            const card = document.createElement("article");
            card.className = "book-card";
            card.dataset.bookIndex = bookIndex;

            const imageWrap = document.createElement("div");
            imageWrap.className = "book-image-wrap";

            const img = document.createElement("img");
            img.src = book.image;
            img.alt = "Book cover: " + book.title;
            img.loading = "lazy";
            imageWrap.appendChild(img);

            const info = document.createElement("div");
            info.className = "book-info";

            const category = document.createElement("span");
            category.className = "book-category";
            category.textContent = book.categoryName;

            const title = document.createElement("h3");
            title.textContent = book.title;

            const author = document.createElement("p");
            author.className = "book-author";
            author.textContent = "Author: " + book.author;
            const actions = document.createElement("div");
            actions.className = "book-actions";

            const status = document.createElement("span");
            status.className = book.available ? "availability" : "availability unavailable";
            status.textContent = book.available ? "Available for Borrowing" : "Currently Unavailable";

            const borrowButton = document.createElement("button");
            borrowButton.type = "button";
            borrowButton.className = "borrow-button";
            borrowButton.textContent = "Borrow";
            borrowButton.disabled = !book.available;

            if (!book.available) {
                borrowButton.classList.add("borrow-disabled");
            }

            actions.append(status, borrowButton);
            info.append(category, title, author, actions);
            card.append(imageWrap, info);
            bookGrid.appendChild(card);
        });
    }


    // =====================================
    // 8. BORROW BOOK
    // =====================================

    bookGrid.addEventListener("click", function (event) {

        const button = event.target.closest(".borrow-button");
        if (!button || button.disabled) return;

        const card = button.closest(".book-card");
        const bookIndex = Number(card.dataset.bookIndex);
        const selectedBook = books[bookIndex];

        if (!selectedBook.available) return;

        const currentUser = localStorage.getItem("user") || "GUEST";

        const today = new Date();
        const due = new Date();
        due.setDate(due.getDate() + LOAN_DAYS);

        const loans = getLoans();

        loans.push({
            id: "LN-" + Date.now(),
            user: currentUser,
            title: selectedBook.title,
            author: selectedBook.author,
            category: selectedBook.category,
            categoryName: selectedBook.categoryName,
            image: selectedBook.image,
            borrowedDate: toDateStr(today),
            dueDate: toDateStr(due),
            status: "Borrowed"
        });

        saveLoans(loans);

        selectedBook.available = false;
        saveBooks(books);

        alert(
            "Book borrowed successfully!\n" +
            "Return it by: " + toDateStr(due) + " (" + LOAN_DAYS + " days)\n" +
            "Late fine: $2 per day."
        );

        window.location.href = "my-loans.html";
    });


    // =====================================
    // 9. CATEGORY SELECTION
    // =====================================

    categoryFilters.addEventListener("click", function (event) {

        const button = event.target.closest(".category-card");
        if (!button) return;

        activeCategory = button.dataset.category;

        // history.replaceState بيدي خطأ في بعض المتصفحات لما الملف يتفتح من الجهاز، فلفيناه بـ try
        try {
            if (activeCategory === "all") {
                history.replaceState(null, "", "books.html");
            } else {
                history.replaceState(null, "", "books.html?category=" + encodeURIComponent(activeCategory));
            }
        } catch (e) {}

        renderCategoryFilters();
        renderBooks();
    });


    // =====================================
    // 10. SEARCH BOOKS
    // =====================================

    bookSearch.addEventListener("input", renderBooks);

    clearBookSearch.addEventListener("click", function () {
        bookSearch.value = "";
        renderBooks();
        bookSearch.focus();
    });


    // =====================================
    // 11. INITIAL DISPLAY
    // =====================================

    renderCategoryFilters();
    renderBooks();

    window.addEventListener("storage", function (event) {
        if (event.key === "books") {
            books = getBooks();
            renderBooks();
        }
    });
}