const express = require('express');
const mongoose = require('mongoose');

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------- DB CONNECT ----------------
mongoose.connect("mongodb://localhost:27017/company")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// ---------------- SCHEMA ----------------
const employeeSchema = new mongoose.Schema({
    name: String,
    department: String,
    designation: String,
    salary: Number,
    joining_date: String
});

const Employee = mongoose.model("Employee", employeeSchema);

// ---------------- INSERT 5 EMPLOYEES ----------------
app.get('/insert', async (req, res) => {

    const employees = [
        { name: "A", department: "IT", designation: "Developer", salary: 40000, joining_date: "2023-01-01" },
        { name: "B", department: "HR", designation: "Manager", salary: 50000, joining_date: "2022-02-10" },
        { name: "C", department: "Finance", designation: "Analyst", salary: 45000, joining_date: "2021-03-15" },
        { name: "D", department: "IT", designation: "Tester", salary: 35000, joining_date: "2023-05-20" },
        { name: "E", department: "Sales", designation: "Executive", salary: 30000, joining_date: "2022-07-11" }
    ];

    await Employee.insertMany(employees);
    res.send("5 Employees Inserted");
});

// ---------------- DISPLAY ----------------
app.get('/employees', async (req, res) => {
    const data = await Employee.find();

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

// ---------------- ADD EMPLOYEE ----------------
app.post('/employees', async (req, res) => {
    await Employee.create(req.body);
    res.send("Employee Added");
});

// ---------------- UPDATE ----------------
app.put('/employees/:name', async (req, res) => {
    await Employee.updateOne(
        { name: req.params.name },
        { $set: req.body }
    );
    res.send("Employee Updated");
});

// ---------------- DELETE ----------------
app.delete('/employees/:name', async (req, res) => {
    await Employee.deleteOne({ name: req.params.name });
    res.send("Employee Deleted");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log("Server running on http://localhost:3000");
});