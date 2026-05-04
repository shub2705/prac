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

    const db = client.db("music");
    collection = db.collection("song_details");
}

connectDB();

// ---------------- INSERT (a,b,c) ----------------
app.get('/insert', async (req, res) => {

    const songs = [
                { Songname: "Tum Hi Ho", Film: "Aashiqui 2", Music_director: "Mithoon", singer: "Arijit Singh" },
                { Songname: "Kal Ho Naa Ho", Film: "Kal Ho Naa Ho", Music_director: "Shankar-Ehsaan-Loy", singer: "Sonu Nigam" },
                { Songname: "Jai Ho", Film: "Slumdog Millionaire", Music_director: "A. R. Rahman", singer: "Sukhwinder Singh" },
                { Songname: "Chaiyya Chaiyya", Film: "Dil Se", Music_director: "A. R. Rahman", singer: "Sukhwinder Singh" },
                { Songname: "Kesariya", Film: "Brahmastra", Music_director: "Pritam", singer: "Arijit Singh" }
            ];

    await collection.insertMany(songs);
    res.send("✅ 5 Songs Inserted");
});

// ---------------- DISPLAY TABLE (d,k) ----------------
app.get('/songs', async (req, res) => {
    const songs = await collection.find().toArray();

    let html = `
    <h2>Song Details</h2>
    <table border="1" cellpadding="10">
    <tr>
        <th>Song</th>
        <th>Film</th>
        <th>Director</th>
        <th>Singer</th>
        <th>Actor</th>
        <th>Actress</th>
    </tr>`;

    songs.forEach(s => {
        html += `
        <tr>
            <td>${s.Songname}</td>
            <td>${s.Film}</td>
            <td>${s.Music_director}</td>
            <td>${s.singer}</td>
            <td>${s.actor || ""}</td>
            <td>${s.actress || ""}</td>
        </tr>`;
    });

    html += "</table>";
    res.send(html);
});

// ---------------- COUNT (d) ----------------
app.get('/count', async (req, res) => {
    const count = await collection.countDocuments();
    res.send(`Total Songs: ${count}`);
});

// ---------------- FILTERS (e,f,i) ----------------
app.get('/songs/director/:director', async (req, res) => {
    const songs = await collection.find({
        Music_director: req.params.director
    }).toArray();

    res.json(songs);
})

app.get('/songs/director/:director/singer/:singer', async (req, res) => {
    const songs = await collection.find({
        Music_director: req.params.director,
        singer: req.params.singer
    }).toArray();

    res.json(songs);
});

app.get('/songs/film/:film/singer/:singer', async (req, res) => {
    const songs = await collection.find({
        Film: req.params.film,
        singer: req.params.singer
    }).toArray();

    res.json(songs);
});

// ---------------- DELETE (g) ----------------
app.delete('/songs/:songname', async (req, res) => {
    await collection.deleteOne({ Songname: req.params.songname });
    res.send("🗑️ Song Deleted");
});

// ---------------- ADD NEW (h) ----------------
app.post('/songs', async (req, res) => {
    await collection.insertOne(req.body);
    res.send("✅ New Song Added");
});
app.get('/songs/:songname/:film/:director/:singer', async (req, res) => {
    await collection.insertOne({
        Songname : req.params.songname,
        Music_director : req.params.director,
        Film : req.params.film,
        singer : req.params.singer

    });
    res.send("✅ New Song Added");
});

// ---------------- UPDATE (j) ----------------
app.put('/songs/:songname', async (req, res) => {
    await collection.updateOne(
        { Songname: req.params.songname },
        {
            $set: {
                actor: req.body.actor,
                actress: req.body.actress
            }
        }
    );

    res.send("✏️ Song Updated");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});





// ---------------- TERMINAL REQUESTS ----------------

// ---------------- POST (ADD NEW SONG) ----------------

// 🔹 Multiline (readable)
/*
curl -X POST http://localhost:3000/songs \
-H "Content-Type: application/json" \
-d '{
    "Songname": "New Song",
    "Film": "Test Film",
    "Music_director": "Test Director",
    "singer": "Test Singer"
}'
*/

// 🔹 Single line (exam-friendly)
/// curl -X POST http://localhost:3000/songs -H "Content-Type: application/json" -d '{"Songname":"New Song","Film":"Test Film","Music_director":"Test Director","singer":"Test Singer"}'


// ---------------- PUT (UPDATE SONG) ----------------

// 🔹 Multiline
/*
curl -X PUT http://localhost:3000/songs/Tum%20Hi%20Ho \
-H "Content-Type: application/json" \
-d '{
    "actor": "Aditya Roy Kapur",
    "actress": "Shraddha Kapoor"
}'
*/

// 🔹 Single line
/// curl -X PUT http://localhost:3000/songs/Tum%20Hi%20Ho -H "Content-Type: application/json" -d '{"actor":"Aditya Roy Kapur","actress":"Shraddha Kapoor"}'


// ---------------- DELETE SONG ----------------

// 🔹 Multiline
/*
curl -X DELETE http://localhost:3000/songs/Tum%20Hi%20Ho
*/

// 🔹 Single line
/// curl -X DELETE http://localhost:3000/songs/Tum%20Hi%20Ho