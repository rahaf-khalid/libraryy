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

const categoryNames = {
    spy: "جاسوسية",
    mystery: "غموض",
    harry: "هاري بوتر",
    romance: "رومانسية"
};

function showFrame(type) {
    const frame = document.getElementById("frame");
    if (!frame) return;

    if (type === "add") frame.src = "add.html";
    else if (type === "update") frame.src = "update.html";
    else if (type === "remove") frame.src = "remove.html";
}

function getBooks() {
    const saved = localStorage.getItem("books");
    if (saved !== null) {
        return JSON.parse(saved);
    }
    localStorage.setItem("books", JSON.stringify(defaultBooks));
    return defaultBooks;
}

function saveBooks(books) {
    localStorage.setItem("books", JSON.stringify(books));
}

function normalizeCategory(value) {
    const v = value.trim().toLowerCase();
    if (v === "spy" || v === "جاسوسية") return { id: "spy", name: "جاسوسية" };
    if (v === "mystery" || v === "غموض") return { id: "mystery", name: "غموض" };
    if (v === "harry" || v === "harry potter" || v === "هاري بوتر") return { id: "harry", name: "هاري بوتر" };
    if (v === "romance" || v === "رومانسية") return { id: "romance", name: "رومانسية" };
    return { id: v, name: value.trim() };
}


const bookImageInput = document.getElementById("bookImage");
if (bookImageInput) {
    bookImageInput.addEventListener("change", function () {
        const file = this.files[0];
        const preview = document.getElementById("preview");
        if (file && preview) {
            const reader = new FileReader();
            reader.onload = function (e) {
                preview.src = e.target.result;
                preview.style.display = "block";
            };
            reader.readAsDataURL(file);
        }
    });
}

function addBook(event) {
    event.preventDefault();

    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value;
    const imageFile = document.getElementById("bookImage").files[0];

    if (!title || !author || !category || !imageFile) {
        alert("Please fill in all fields.");
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        const books = getBooks();
        books.push({
            title: title,
            author: author,
            category: category,
            categoryName: categoryNames[category] || category,
            image: e.target.result,
            available: true
        });
        saveBooks(books);

        document.getElementById("addBookForm").reset();
        const preview = document.getElementById("preview");
        if (preview) preview.style.display = "none";

        alert("Book added successfully!");
    };
    reader.readAsDataURL(imageFile);
}