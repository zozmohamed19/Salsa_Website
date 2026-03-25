const router = require("express").Router();
const Order = require("../models/Order");
const auth = require("../middleware/auth");

// create order
router.post("/", auth, async (req, res) => {
    const order = new Order(req.body);
    await order.save();
    res.json(order);
});

// get user orders
router.get("/my", auth, async (req, res) => {
    const orders = await Order.find({ userId: req.user.id });
    res.json(orders);
});

// admin: get all orders
router.get("/all", auth, async (req, res) => {
    const orders = await Order.find();
    res.json(orders);
});

// update status
router.put("/:id", auth, async (req, res) => {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body);
    res.json(order);
});

module.exports = router;