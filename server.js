const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

// ✅ Middleware (use body-parser instead of express.json)
app.use(bodyParser.json());

// Path to db.json
const dbPath = path.join(__dirname, "db.json");

// Helpers
function readDB() {
  const data = fs.readFileSync(dbPath, "utf-8");
  return JSON.parse(data);
}
function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// ---------------- ROUTES ----------------

// POST /books → Add a new book
app.post("/books", (req, res) => {
  try {
    console.log("BODY RECEIVED:", req.body); // 👈 Debugging

    const db = readDB();
    const { title, author, year } = req.body;

    if (!title || !author || !year) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const newBook = {
      id: db.books.length ? db.books[db.books.length - 1].id + 1 : 1,
      title,
      author,
      year,
    };

    db.books.push(newBook);
    writeDB(db);

    res.status(201).json(newBook);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server Error" });
  }
});

// GET /books → Retrieve all books
app.get("/books", (req, res) => {
  try {
    const db = readDB();
    res.json(db.books);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// GET /books/:id → Retrieve book by ID
app.get("/books/:id", (req, res) => {
  try {
    const db = readDB();
    const book = db.books.find((b) => b.id === parseInt(req.params.id));
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// PUT /books/:id → Update a book
app.put("/books/:id", (req, res) => {
  try {
    const db = readDB();
    const book = db.books.find((b) => b.id === parseInt(req.params.id));
    if (!book) return res.status(404).json({ message: "Book not found" });

    const { title, author, year } = req.body;
    if (title) book.title = title;
    if (author) book.author = author;
    if (year) book.year = year;

    writeDB(db);
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// DELETE /books/:id → Delete a book
app.delete("/books/:id", (req, res) => {
  try {
    const db = readDB();
    const index = db.books.findIndex((b) => b.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ message: "Book not found" });

    db.books.splice(index, 1);
    writeDB(db);

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// GET /books/search?author=&title=
app.get("/books/search", (req, res) => {
  try {
    const { author, title } = req.query;
    const db = readDB();

    let results = db.books;

    if (author) {
      results = results.filter((b) =>
        b.author.toLowerCase().includes(author.toLowerCase())
      );
    }

    if (title) {
      results = results.filter((b) =>
        b.title.toLowerCase().includes(title.toLowerCase())
      );
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "No books found" });
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
});

// Handle undefined routes
app.use((req, res) => {
  res.status(404).json({ error: "404 Not Found" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});