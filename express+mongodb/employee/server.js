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

    const db = client.db("company");
    collection = db.collection("employees");
}

connectDB();

// ---------------- INSERT 5 EMPLOYEES ----------------
app.get('/insert', async (req, res) => {

    const employees = [
        { name: "A", department: "IT", designation: "Developer", salary: 40000, joining_date: "2023-01-01" },
        { name: "B", department: "HR", designation: "Manager", salary: 50000, joining_date: "2022-02-10" },
        { name: "C", department: "Finance", designation: "Analyst", salary: 45000, joining_date: "2021-03-15" },
        { name: "D", department: "IT", designation: "Tester", salary: 35000, joining_date: "2023-05-20" },
        { name: "E", department: "Sales", designation: "Executive", salary: 30000, joining_date: "2022-07-11" }
    ];

    await collection.insertMany(employees);
    res.send("✅ 5 Employees Inserted");
});

// ---------------- DISPLAY TABLE ----------------
app.get('/employees', async (req, res) => {
    const data = await collection.find().toArray();

    let html = `
    <h2>Employee Records</h2>
    <table border="1" cellpadding="10">
    <tr>
        <th>Name</th>
        <th>Department</th>
        <th>Designation</th>
        <th>Salary</th>
        <th>Joining Date</th>
    </tr>`;

    data.forEach(e => {
        html += `
        <tr>
            <td>${e.name}</td>
            <td>${e.department}</td>
            <td>${e.designation}</td>
            <td>${e.salary}</td>
            <td>${e.joining_date}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- ADD NEW EMPLOYEE (POST) ----------------
app.post('/employees', async (req, res) => {
    await collection.insertOne(req.body);
    res.send("✅ Employee Added");
});

// ---------------- UPDATE EMPLOYEE (PUT) ----------------
app.put('/employees/:name', async (req, res) => {
    await collection.updateOne(
        { name: req.params.name },
        { $set: req.body }
    );

    res.send("✏️ Employee Updated");
});

// ---------------- DELETE EMPLOYEE ----------------
app.delete('/employees/:name', async (req, res) => {
    await collection.deleteOne({ name: req.params.name });
    res.send("🗑️ Employee Deleted");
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

// Insert 5 employees
// http://localhost:3000/insert

// Display all employees
// http://localhost:3000/employees



// ---------------- POST (ADD NEW EMPLOYEE) ----------------

// 🔹 Multiline
/*
curl -X POST http://localhost:3000/employees \
-H "Content-Type: application/json" \
-d '{
    "name": "F",
    "department": "IT",
    "designation": "Developer",
    "salary": 42000,
    "joining_date": "2024-01-01"
}'
*/

// 🔹 Single line
// curl -X POST http://localhost:3000/employees -H "Content-Type: application/json" -d '{"name":"F","department":"IT","designation":"Developer","salary":42000,"joining_date":"2024-01-01"}'



// ---------------- PUT (UPDATE EMPLOYEE) ----------------

// 🔹 Multiline
/*
curl -X PUT http://localhost:3000/employees/A \
-H "Content-Type: application/json" \
-d '{
    "salary": 60000,
    "designation": "Senior Developer"
}'
*/

// 🔹 Single line
// curl -X PUT http://localhost:3000/employees/A -H "Content-Type: application/json" -d '{"salary":60000,"designation":"Senior Developer"}'



// ---------------- DELETE EMPLOYEE ----------------

// 🔹 Multiline
/*
curl -X DELETE http://localhost:3000/employees/A
*/

// 🔹 Single line
// curl -X DELETE http://localhost:3000/employees/A