const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------- DB CONNECT ----------------
mongoose.connect("mongodb://localhost:27017/bookstore")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// ---------------- SCHEMA ----------------
const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    price: Number,
    genre: String
});

const Book = mongoose.model("Book", bookSchema);

// ---------------- INSERT ----------------
app.get('/insert', async (req, res) => {

    const books = [
        { title: "Atomic Habits", author: "James Clear", price: 500, genre: "Self-help" },
        { title: "Clean Code", author: "Robert C. Martin", price: 700, genre: "Programming" },
        { title: "Alchemist", author: "Paulo Coelho", price: 300, genre: "Fiction" },
        { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", price: 400, genre: "Finance" },
        { title: "Deep Work", author: "Cal Newport", price: 600, genre: "Productivity" }
    ];

    await Book.insertMany(books);
    res.send("5 Books Inserted");
});

// ---------------- DISPLAY ----------------
app.get('/books', async (req, res) => {
    const data = await Book.find();

    let html = `
    <h2>Book List</h2>
    <table border="1" cellpadding="10">
    <tr>
        <th>Title</th>
        <th>Author</th>
        <th>Price</th>
        <th>Genre</th>
    </tr>`;

    data.forEach(b => {
        html += `
        <tr>
            <td>${b.title}</td>
            <td>${b.author}</td>
            <td>${b.price}</td>
            <td>${b.genre}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- ADD ----------------
app.post('/books', async (req, res) => {
    await Book.create(req.body);
    res.send("Book Added");
});

// ---------------- UPDATE ----------------
app.put('/books/:title', async (req, res) => {
    await Book.updateOne(
        { title: req.params.title },
        { $set: req.body }
    );
    res.send("Book Updated");
});

// ---------------- DELETE ----------------
app.delete('/books/:title', async (req, res) => {
    await Book.deleteOne({ title: req.params.title });
    res.send("Book Deleted");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log("Server running on http://localhost:3000");
});