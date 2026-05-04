const express =require('express');
const {MongoClient} = require("mongodb"); //We need MongoClient to connect Node.js with MongoDB; Think of it like: Node.js wants to talk to MongoDB ;MongoClient is the connector

const cors = require("cors");
/*
We need this because later our index.html will fetch data from:
http://localhost:3000/songs
Without CORS, browser may block the request.
*/

const app=express();
const PORT=3000;

//-----------------------------------------------------
//middlewares

app.use(cors());
//Enables cross-origin requests Without this → browser gives error like:CORS policy blocked request

app.use(express.json());
//This allows server to understand JSON data
//----------------------------------------------------------

//-------------------------------------------------------
//MongoDb Connnection Setup 
const url="mongodb://localhost:27017";

const client =new MongoClient(url);
/*
This creates a MongoDB client.
Meaning:
Node.js is ready to connect with MongoDB
*/

const dbname="music";
//--------------------------------------------------

async function connectDB()
{
    await client.connect();
    console.log("MongoDB connected to server!");

    const db=client.db(dbname);

    const collection=db.collection("song_details");

    return collection;
}
//----------------------------------------------------------------------



//ADDING API ROUTES AND ALL . 

//isnert or intialise the db
app.get('/insert' , async (req , res)=>{

    const collection =await connectDB();
    /*
    This gives us access to:
    Database: music
    Collection: song_details
    */

    const songs = [
    {
        Songname: "Tum Hi Ho",
        Film: "Aashiqui 2",
        Music_director: "Mithoon",
        singer: "Arijit Singh"
    },
    {
        Songname: "Kal Ho Naa Ho",
        Film: "Kal Ho Naa Ho",
        Music_director: "Shankar-Ehsaan-Loy",
        singer: "Sonu Nigam"
    },
    {
        Songname: "Jai Ho",
        Film: "Slumdog Millionaire",
        Music_director: "A. R. Rahman",
        singer: "Sukhwinder Singh"
    },
    {
        Songname: "Chaiyya Chaiyya",
        Film: "Dil Se",
        Music_director: "A. R. Rahman",
        singer: "Sukhwinder Singh"
    },
    {
        Songname: "Kesariya",
        Film: "Brahmastra",
        Music_director: "Pritam",
        singer: "Arijit Singh"
    }
];
    await collection.insertMany(songs);

    res.send("DB initialiased and demo records isnerted succesfully");
});



app.get('/songs' , async (req , res)=>{
   const collection =await connectDB();

   const songs = await collection.find({}).toArray();

   res.json(songs);

});


app.get('/count',async (req , res)=>{
    const collection =await connectDB();

    const count=await collection.countDocuments();

    res.status(200).send(`${count}`);

});



app.get('/songs/director/:director' , async(req , res)=>{
    const collection=await connectDB();

    const director = req.params.director;

    const songs = await collection.find({
        Music_director:director

    }).toArray();


    res.json(songs);

});

app.get('/songs/director/:director/singer/:singer' , async(req , res)=>{
    const collection=await connectDB();

    const director = req.params.director;
     const singer = req.params.singer;
    const songs = await collection.find({
        Music_director:director,
        singer:singer

    }).toArray();


    res.json(songs);

});


app.delete('/songs/:songname' , async(req,res)=>{
    const collection =await connectDB();

    const songname =req.params.songname;

    await collection.deleteOne({
        Songname:songname
    });

    res.status(200).send("song deleted succesfullly!!");


});



app.post('/songs',async(req, res)=>{
    const collection =await connectDB();

    const newsong =req.body;

    await collection.insertOne(newsong);

    res.status(200).send("osng inserted succesfully");

});


app.get("/songs/film/:film/singer/:singer", async (req, res) => {
    const collection = await connectDB();

    const film = req.params.film;
    const singer = req.params.singer;

    const songs = await collection.find({
        Film: film,
        singer: singer
    }).toArray();

    res.json(songs);
});


app.put('/songs/:songname' , async(req , res)=>{
    const collection=await connectDB();

    const songname=req.params.songname;

    await collection.updateOne(
        {Songname:songname},
        {
            $set:{
                actor:req.body.actor,
                actress:req.body.actress
            }
        }
    );

    res.send(`${songname} updated sucessfully!!`);

});


app.listen(PORT , ()=>{
    console.log(`server running on PORT ${PORT}`);
});