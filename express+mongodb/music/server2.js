const express = require("express");
const mongoose = require("mongoose");


const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------- DB CONNECT ----------------
mongoose.connect("mongodb://localhost:27017/music")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

// ---------------- SCHEMA ----------------
const songSchema = new mongoose.Schema({
    Songname: String,
    Film: String,
    Music_director: String,
    singer: String,
    actor: String,
    actress: String
});

const Song = mongoose.model("Song", songSchema);

// ---------------- INSERT ----------------
app.get("/insert", async (req, res) => {

    const songs = [
        { Songname: "Tum Hi Ho", Film: "Aashiqui 2", Music_director: "Mithoon", singer: "Arijit Singh" },
        { Songname: "Kal Ho Naa Ho", Film: "Kal Ho Naa Ho", Music_director: "Shankar-Ehsaan-Loy", singer: "Sonu Nigam" },
        { Songname: "Jai Ho", Film: "Slumdog Millionaire", Music_director: "A. R. Rahman", singer: "Sukhwinder Singh" },
        { Songname: "Chaiyya Chaiyya", Film: "Dil Se", Music_director: "A. R. Rahman", singer: "Sukhwinder Singh" },
        { Songname: "Kesariya", Film: "Brahmastra", Music_director: "Pritam", singer: "Arijit Singh" }
    ];

    await Song.insertMany(songs);
    res.send("5 songs inserted");
});

// ---------------- DISPLAY ----------------
app.get("/songs", async (req, res) => {
    const songs = await Song.find();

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

// ---------------- COUNT ----------------
app.get("/count", async (req, res) => {
    const count = await Song.countDocuments();
    res.send(`Total Songs: ${count}`);
});

// ---------------- FILTERS ----------------
app.get("/songs/director/:director", async (req, res) => {
    const songs = await Song.find({ Music_director: req.params.director });
    res.json(songs);
});

app.get("/songs/director/:director/singer/:singer", async (req, res) => {
    const songs = await Song.find({
        Music_director: req.params.director,
        singer: req.params.singer
    });
    res.json(songs);
});

app.get("/songs/film/:film/singer/:singer", async (req, res) => {
    const songs = await Song.find({
        Film: req.params.film,
        singer: req.params.singer
    });
    res.json(songs);
});

// ---------------- DELETE ----------------
app.delete("/songs/:songname", async (req, res) => {
    await Song.deleteOne({ Songname: req.params.songname });
    res.send("Song deleted");
});

// ---------------- ADD ----------------
app.post("/songs", async (req, res) => {
    await Song.create(req.body);
    res.send("New Song Added");
});

// ---------------- UPDATE ----------------
app.put("/songs/:songname", async (req, res) => {
    await Song.updateOne(
        { Songname: req.params.songname },
        {
            $set: {
                actor: req.body.actor,
                actress: req.body.actress
            }
        }
    );
    res.send("Song Updated");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
    console.log("Server running on http://localhost:3000");
});