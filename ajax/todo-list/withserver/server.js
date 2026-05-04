const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static(".")); // serve HTML

let tasks = [];

// GET tasks
app.get("/tasks", (req, res) => {
    res.json(tasks);
});

// SAVE tasks
app.post("/tasks", (req, res) => {
    tasks = req.body;
    res.send("Saved");
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));