const express = require('express');
const { MongoClient } = require("mongodb");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ---------------- DB SETUP ----------------
const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

let collection;

async function connectDB() {
    await client.connect();
    console.log("MongoDB connected!");

    const db = client.db("bookstore");
    collection = db.collection("books");
}

connectDB();

// ---------------- INSERT SAMPLE BOOKS ----------------
app.get('/insert', async (req, res) => {

    const books = [
        { title: "Atomic Habits", author: "James Clear", price: 500, genre: "Self-help" },
        { title: "Clean Code", author: "Robert C. Martin", price: 700, genre: "Programming" },
        { title: "Alchemist", author: "Paulo Coelho", price: 300, genre: "Fiction" },
        { title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", price: 400, genre: "Finance" },
        { title: "Deep Work", author: "Cal Newport", price: 600, genre: "Productivity" }
    ];

    await collection.insertMany(books);
    res.send("📚 5 Books Inserted");
});

// ---------------- DISPLAY TABLE ----------------
app.get('/books', async (req, res) => {
    const data = await collection.find().toArray();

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

// ---------------- ADD NEW BOOK (POST) ----------------
app.post('/books', async (req, res) => {
    await collection.insertOne(req.body);
    res.send("✅ Book Added");
});

// ---------------- UPDATE BOOK ----------------
app.put('/books/:title', async (req, res) => {
    await collection.updateOne(
        { title: req.params.title },
        { $set: req.body }
    );

    res.send("✏️ Book Updated");
});

// ---------------- DELETE BOOK ----------------
app.delete('/books/:title', async (req, res) => {
    await collection.deleteOne({ title: req.params.title });
    res.send("🗑️ Book Deleted");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});






// ---------------- PROJECT SETUP ----------------

// Initialize project
// npm init -y

// Install dependencies
// npm install express mongodb cors

// Run server
// node server.js



// ---------------- BASIC GET REQUESTS ----------------

// Insert sample books
// http://localhost:3000/insert

// Display all books
// http://localhost:3000/books



// ---------------- POST (ADD NEW BOOK) ----------------

// 🔹 Multiline
/*
curl -X POST http://localhost:3000/books \
-H "Content-Type: application/json" \
-d '{
    "title": "New Book",
    "author": "Test Author",
    "price": 450,
    "genre": "Education"
}'
*/

// 🔹 Single line
// curl -X POST http://localhost:3000/books -H "Content-Type: application/json" -d '{"title":"New Book","author":"Test Author","price":450,"genre":"Education"}'



// ---------------- PUT (UPDATE BOOK) ----------------

// 🔹 Multiline
/*
curl -X PUT http://localhost:3000/books/Atomic%20Habits \
-H "Content-Type: application/json" \
-d '{
    "price": 550,
    "genre": "Self Development"
}'
*/

// 🔹 Single line
// curl -X PUT http://localhost:3000/books/Atomic%20Habits -H "Content-Type: application/json" -d '{"price":550,"genre":"Self Development"}'



// ---------------- DELETE BOOK ----------------

// 🔹 Multiline
/*
curl -X DELETE http://localhost:3000/books/Atomic%20Habits
*/

// 🔹 Single line
// curl -X DELETE http://localhost:3000/books/Atomic%20Habits