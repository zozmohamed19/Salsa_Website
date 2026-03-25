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

socket.on("newOrder",(order)=>{

order.status = "جديد";

orders.push(order);

io.emit("newOrder",order);

});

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

res.json(order);

});


// الطلبات
app.post("/order",(req,res)=>{

const order = req.body;

orders.push(order);

// ارسال الطلب مباشرة للادمن
io.emit("newOrder",order);

res.json({message:"تم استلام الطلب"});
});

app.get("/orders",(req,res)=>{
res.json(orders);
});


// socket connection
io.on("connection",(socket)=>{
console.log("admin connected");
});


server.listen(3000,()=>{
console.log("server running on 3000");
});

app.get("/track/:code",(req,res)=>{

const order = orders.find(o => o.code === req.params.code);

res.json(order);

});