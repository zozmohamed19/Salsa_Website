const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server,{
cors:{origin:"*"}
});


io.on("connection",(socket)=>{

console.log("admin connected");

});


let products = [];
let orders = [];


// المنتجات
app.post("/add-product",(req,res)=>{
const product = req.body;
products.push(product);
res.json({message:"تم إضافة المنتج"});
});

app.get("/products",(req,res)=>{
res.json(products);
});

app.get("/track/:code",(req,res)=>{

const order = orders.find(o => o.code === req.params.code);

if(!order){
return res.status(404).json({error:"order not found"});
}

res.json(order);

});


// الطلبات
app.post("/order",(req,res)=>{

const order = req.body;

order.status = "جديد";

orders.push(order);

// إرسال الطلب لكل الأدمن
io.emit("newOrder",order);

res.json({message:"تم استلام الطلب"});

});


server.listen(3000,()=>{
console.log("server running on 3000");
});


