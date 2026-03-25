const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { 
        origin: "https://salsa-three.vercel.app/" 
    }
});

app.use(cors({
    origin: "https://salsa-three.vercel.app/"
}));
app.use(express.json());

let orders = [];
let products = [];

/* =======================
   المنتجات
======================= */

// get products
app.get("/products", (req, res) => {
    res.json(products);
});

// add product
app.post("/add-product", (req, res) => {
    products.push(req.body);
    res.json({ success: true });
});

// delete product
app.delete("/delete-product/:name", (req, res) => {
    products = products.filter(p => p.name !== req.params.name);
    res.json({ success: true });
});

// update product
app.put("/update-product/:name", (req, res) => {
    const index = products.findIndex(p => p.name === req.params.name);
    if (index !== -1) {
        products[index] = req.body;
    }
    res.json({ success: true });
});

/* =======================
   الطلبات
======================= */

// new order
app.post("/order", (req, res) => {
    const order = req.body;

    orders.push(order);

    // إرسال للأدمن لحظيًا
    io.emit("newOrder", order);

    res.json({ success: true });
});

// get all orders
app.get("/orders", (req, res) => {
    res.json(orders);
});

// track order
app.get("/track/:code", (req, res) => {
    const order = orders.find(o => o.code === req.params.code);

    if (!order) {
        return res.json({ error: "not found" });
    }

    res.json(order);
});

// update status
app.post("/update-status", (req, res) => {
    const { code, status } = req.body;

    const order = orders.find(o => o.code === code);

    if (order) {
        order.status = status;

        // ممكن تبعتها للعميل كمان
        io.emit("orderUpdated", order);
    }

    res.json({ success: true });
});

/* =======================
   Socket
======================= */

io.on("connection", (socket) => {
    console.log("user connected");
});

/* =======================
   تشغيل السيرفر
======================= */

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});