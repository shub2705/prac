const express = require("express")
const { MongoClient } = require("mongodb")
const cors = require("cors")

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json())

const url = "mongodb://127.0.0.1:27017"
const client = new MongoClient(url)

let collection;

async function connectDB(){
    await client.connect();
    console.log("MONGO DB connected");

    const db = client.db("marks");
    collection = db.collection("student_marks");
}
connectDB();

app.get("/insert" , async(req , res) =>{
    const marks = [
        {Name:"Shubham",Rollno:"33164",WAD:100,CC:95,DSBDA:90,CNS:85,AI:90},
        {Name:"Manas",Rollno:"33162",WAD:99,CC:94,DSBDA:91,CNS:87,AI:91},
        {Name:"Mayur",Rollno:"33163",WAD:98,CC:93,DSBDA:96,CNS:83,AI:92},
        {Name:"Amar",Rollno:"33166",WAD:97,CC:92,DSBDA:92,CNS:82,AI:93},
        {Name:"Aaditya",Rollno:"33165",WAD:96,CC:91,DSBDA:93,CNS:81,AI:94}
    
    ]
    await collection.insertMany(marks);
    res.send("Marks of 5 students inserted")
});



app.get("/marks" , async(req , res) =>{
    const marks = await collection.find().toArray();
    let html = `
    <table border = "1" cellpadding = "10">
    <tr>
    <th>Name</th>
    <th>Roll No</th>
    <th>WAD</th>
    <th>CC</th>
    <th>DSBDA</th>
    <th>CNS</th>
    <th>AI</th>
    </tr>
    `

    marks.forEach(m=>{
        html +=
        `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>
        `
    });
    html += `</table>`
    res.send(html)
});

app.get("/count" , async(req , res) =>{
    const count = await collection.countDocuments();
    res.send(`Total students:${count}`);
});

app.get("/dsbdatopper" , async(req , res) =>{
    const marks = await collection.find({
        DSBDA : {$gt : 95}
    }).toArray();

    let html = `
    <table border = "1" cellpadding = "10">
    <tr>
    <th>Name</th>
    <th>Roll No</th>
    <th>WAD</th>
    <th>CC</th>
    <th>DSBDA</th>
    <th>CNS</th>
    <th>AI</th>
    </tr>
    `

    marks.forEach(m=>{
        html +=
        `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>
        `
    });
    html += `</table>`
    res.send(html)

});


app.put("/marks/:name" , async(req , res) =>{
    await collection.updateOne(
        {Name:req.params.name},
        {
            $inc:{
                WAD : 10,
                CC : 10,
                DSBDA:10,
                CNS:10,
                AI:10
            }
        }
    )
     res.send("Marks Updated");
})

app.delete("/all", async(req , res) =>{
    await collection.deleteMany();
    res.send("All Entries deleted")
})

app.get("/alltopper" , async(req , res) =>{
    const marks = await collection.find({
        WAD:{$gt : 85},
        CC:{$gt : 85},
        DSBDA:{$gt : 85},
        CNS:{$gt : 85},
        AI:{$gt : 85}
    }).toArray();

    let html = `
    <table border = "1" cellpadding = "10">
    <tr>
    <th>Name</th>
    <th>Roll No</th>
    <th>WAD</th>
    <th>CC</th>
    <th>DSBDA</th>
    <th>CNS</th>
    <th>AI</th>
    </tr>
    `

    marks.forEach(m=>{
        html +=
        `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>
        `
    });
    html += `</table>`
    res.send(html)


})

app.get("/lesscnscc" , async(req , res) =>{
    const marks = await collection.find({
        CC:{$lt : 95},
        CNS:{$lt : 85}
    }).toArray();

    let html = `
    <table border = "1" cellpadding = "10">
    <tr>
    <th>Name</th>
    <th>Roll No</th>
    <th>WAD</th>
    <th>CC</th>
    <th>DSBDA</th>
    <th>CNS</th>
    <th>AI</th>
    </tr>
    `

    marks.forEach(m=>{
        html +=
        `
        <tr>
        <td>${m.Name}</td>
        <td>${m.Rollno}</td>
        <td>${m.WAD}</td>
        <td>${m.CC}</td>
        <td>${m.DSBDA}</td>
        <td>${m.CNS}</td>
        <td>${m.AI}</td>
        </tr>
        `
    });
    html += `</table>`
    res.send(html)


})

app.delete("/student/:name" , async(req,res) =>{
    await collection.deleteOne({
        Name : req.params.name
    })
    res.send("Student deleted");
});


app.listen(3000 , () =>{
    console.log("App running on http://localhost:3000");
});





// ---------------- PROJECT SETUP ----------------

// Initialize project
// npm init -y

// Install dependencies
// npm install express mongodb cors

// Run server
// node server.js



// ---------------- BASIC GET REQUESTS ----------------

// Insert sample data
// http://localhost:3000/insert

// Show all marks
// http://localhost:3000/marks

// Count students
// http://localhost:3000/count

// DSBDA topper (>95)
// http://localhost:3000/dsbdatopper

// All subject topper (>85 in all)
// http://localhost:3000/alltopper

// Students with CC < 95 and CNS < 85
// http://localhost:3000/lesscnscc



// ---------------- PUT (UPDATE MARKS +10) ----------------

// 🔹 Multiline
/*
curl -X PUT http://localhost:3000/marks/Shubham
*/

// 🔹 Single line
// curl -X PUT http://localhost:3000/marks/Shubham



// ---------------- DELETE ALL DATA ----------------

// 🔹 Multiline
/*
curl -X DELETE http://localhost:3000/all
*/

// 🔹 Single line
// curl -X DELETE http://localhost:3000/all



// ---------------- DELETE SINGLE STUDENT ----------------

// 🔹 Multiline
/*
curl -X DELETE http://localhost:3000/student/Shubham
*/

// 🔹 Single line
// curl -X DELETE http://localhost:3000/student/Shubham