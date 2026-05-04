const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------- DB CONNECT ----------------
mongoose.connect("mongodb://localhost:27017/marks")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// ---------------- SCHEMA ----------------
const markSchema = new mongoose.Schema({
    Name: String,
    Rollno: String,
    WAD: Number,
    CC: Number,
    DSBDA: Number,
    CNS: Number,
    AI: Number
});

const Mark = mongoose.model("Mark", markSchema);

// ---------------- INSERT ----------------
app.get("/insert", async (req, res) => {
    const marks = [
        {Name:"Shubham",Rollno:"33164",WAD:100,CC:95,DSBDA:90,CNS:85,AI:90},
        {Name:"Manas",Rollno:"33162",WAD:99,CC:94,DSBDA:91,CNS:87,AI:91},
        {Name:"Mayur",Rollno:"33163",WAD:98,CC:93,DSBDA:96,CNS:83,AI:92},
        {Name:"Amar",Rollno:"33166",WAD:97,CC:92,DSBDA:92,CNS:82,AI:93},
        {Name:"Aaditya",Rollno:"33165",WAD:96,CC:91,DSBDA:93,CNS:81,AI:94}
    ];

    await Mark.insertMany(marks);
    res.send("Marks of 5 students inserted");
});

// ---------------- DISPLAY ----------------
app.get("/marks", async (req, res) => {
    const marks = await Mark.find();

    let html = `
    <table border="1" cellpadding="10">
    <tr>
    <th>Name</th>
    <th>Roll No</th>
    <th>WAD</th>
    <th>CC</th>
    <th>DSBDA</th>
    <th>CNS</th>
    <th>AI</th>
    </tr>
    `;

    marks.forEach(m => {
        html += `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- COUNT ----------------
app.get("/count", async (req, res) => {
    const count = await Mark.countDocuments();
    res.send(`Total students: ${count}`);
});

// ---------------- DSBDA TOPPER ----------------
app.get("/dsbdatopper", async (req, res) => {
    const marks = await Mark.find({ DSBDA: { $gt: 95 } });

    let html = `<table border="1" cellpadding="10">`;

    marks.forEach(m => {
        html += `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- UPDATE (+10 MARKS) ----------------
app.put("/marks/:name", async (req, res) => {
    await Mark.updateOne(
        { Name: req.params.name },
        {
            $inc: {
                WAD: 10,
                CC: 10,
                DSBDA: 10,
                CNS: 10,
                AI: 10
            }
        }
    );
    res.send("Marks Updated");
});

// ---------------- DELETE ALL ----------------
app.delete("/all", async (req, res) => {
    await Mark.deleteMany({});
    res.send("All Entries deleted");
});

// ---------------- ALL TOPPER ----------------
app.get("/alltopper", async (req, res) => {
    const marks = await Mark.find({
        WAD: { $gt: 85 },
        CC: { $gt: 85 },
        DSBDA: { $gt: 85 },
        CNS: { $gt: 85 },
        AI: { $gt: 85 }
    });

    let html = `<table border="1" cellpadding="10">`;

    marks.forEach(m => {
        html += `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- LESS CNS + CC ----------------
app.get("/lesscnscc", async (req, res) => {
    const marks = await Mark.find({
        CC: { $lt: 95 },
        CNS: { $lt: 85 }
    });

    let html = `<table border="1" cellpadding="10">`;

    marks.forEach(m => {
        html += `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- DELETE ONE ----------------
app.delete("/student/:name", async (req, res) => {
    await Mark.deleteOne({ Name: req.params.name });
    res.send("Student deleted");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log("App running on http://localhost:3000");
});