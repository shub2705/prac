const http = require("http")
const fs = require("fs")
const path = require("path")

const server = http.createServer((req , res) =>{
    if(req.url == "/products"){
        fs.readFile("products.json" , (err , data) =>{
            res.writeHead(200 , {"Content-Type":"application/json"});
            res.end(data)
        })

    }else if(req.url.startsWith("/images")){
        let filePath = "." + req.url;
        fs.readFile(filePath , (err , data) =>{
            if(err){
                res.writeHead(404);
                res.end("Not Found");
                
            }else{
                res.writeHead(200 , {"Content-Type":"image/jpeg"});
                res.end(data)
            }
        })
    }else if(req.url === "/"){
        fs.readFile("index2.html" , (err , data) =>{
            res.writeHead(200 , {"Content-Type":"text/html"});
            res.end(data);
        })
    }


})

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Server running at http://localhost:3000");
});




