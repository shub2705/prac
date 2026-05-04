const http = require("http");
const fs = require("fs");

const PORT = process.env.PORT || 3000;



const server = http.createServer((req,res) =>{
    if(req.url === "/users"){
        fs.readFile("users.json" , (err , data) =>{
            res.writeHead(200,{"Content-Type":"application/json"});
            res.end(data);
        })
    }
    else if(req.url === "/"){
        fs.readFile("index2.html",(err , data) =>{
            res.writeHead(200 , {"Content-Type":"text/html"});
            res.end(data)
        });
    }

});

server.listen(PORT, () => {
    console.log("Server running");
});