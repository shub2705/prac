const http = require("http");
const fs = require("fs");

const menuItems = [
    { name: "Pizza", price: 200, image: "images/food1.jpeg" },
    { name: "Burger", price: 300, image: "images/food2.jpeg" },
    { name: "Pasta", price: 400, image: "images/food3.jpeg" }
];

const server = http.createServer((req, res) => {
    if (req.url === "/menu") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(menuItems));

    } else if (req.url.startsWith("/images")) {
        let filePath = "." + req.url;
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("Not Found");
            } else {
                res.writeHead(200, { "Content-Type": "image/jpeg" });
                res.end(data);
            }
        });

    } else if (req.url === "/") {
        
        fs.readFile("index.html", (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end("Not Found");
            } else {
                res.writeHead(200, { "Content-Type": "text/html" });
                res.end(data);
            }
        });
    }
});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});