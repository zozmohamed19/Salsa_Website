const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    userId: String,
    name: String,
    phone: String,
    address: String,
    items: Array,
    total: Number,
    status: { type: String, default: "pending" }
});

module.exports = mongoose.model("Order", orderSchema);