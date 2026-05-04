let currentPage = 1;
let productsPerPage = 2;

const products = [
    {
        image: "laptop.jpeg",
        name: "Wireless Headphones",
        price: "₹7,999",
        desc: "Noise-cancelling over-ear headphones."
    },
    {
        image: "laptop.jpeg",
        name: "Smartwatch",
        price: "₹12,999",
        desc: "Fitness tracking smartwatch."
    },
    {
        image: "laptop.jpeg",
        name: "Gaming Mouse",
        price: "₹2,499",
        desc: "Ergonomic gaming mouse."
    },
    {
        image: "laptop.jpeg",
        name: "Laptop Stand",
        price: "₹1,999",
        desc: "Adjustable aluminium stand."
    }

];

let tablebody = document.getElementById("productbody");

function displayProducts(){
    tablebody.innerHTML = "";

    let start = (currentPage-1)*productsPerPage;
    let end = start + productsPerPage;

    for(let i = start ; i<end && i < products.length ; i++){
        let row = document.createElement("tr");

        row.innerHTML = `
        <td><img src = "${products[i].image}"></td>
        <td>${products[i].name}</td>
        <td>${products[i].price}</td>
        <td>${products[i].desc}</td>
        `
        tablebody.appendChild(row);
    }

};

document.getElementById("nextbtn").onclick = function(){
    if(currentPage*productsPerPage < products.length){
        currentPage++;
        displayProducts();
    }
}
document.getElementById("prevbtn").onclick = function(){
    if(currentPage > 1){
        currentPage--;
        displayProducts();
    }
};

displayProducts();