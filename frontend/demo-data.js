/* =========================================================
   بيانات الديمو (Demo data)
   ---------------------------------------------------------
   الملف ده هو اللي بيخلي الموقع يشتغل من غير أي سيرفر:
   الأصناف والأقسام والأسعار كلها هنا، والطلبات بتتخزن في
   localStorage بتاع المتصفح.

   عشان تشبك الباك إند الحقيقي بعدين:
   1) حط رابط السيرفر في apiBase تحت.
   2) امسح <script src="demo-data.js"></script> من صفحات HTML.
   ========================================================= */

window.SALSA_CONFIG = {
    // سيبها فاضية = الموقع يشتغل ديمو من غير سيرفر
    // مثال: "https://salsa-api.onrender.com"
    apiBase: ""
};

// لو فيه سيرفر حقيقي بنحمّل Socket.IO منه (الديمو مش محتاجه)
(function () {
    var base = window.SALSA_CONFIG.apiBase;
    if (!base) return;
    document.write('<script src="' + base + '/socket.io/socket.io.js"><\/script>');
})();

/* =======================
   المنيو (Demo menu)
   img: مسار الصورة بالنسبة لمجلد frontend
======================= */

window.SALSA_DEMO_PRODUCTS = [
    {
        name: "بيتزا مارجريتا",
        price: 120,
        cat: "بيتزا",
        img: "assets/menu/pizza-margherita.jpg",
        desc: "صلصة طماطم إيطالية وموتزاريلا وريحان طازج على عجينة رقيقة."
    },
    {
        name: "بيتزا خضار",
        price: 135,
        cat: "بيتزا",
        img: "assets/menu/pizza-veggie.jpg",
        desc: "فلفل ألوان وزيتون ومشروم وبصل على صلصة طماطم وموتزاريلا."
    },
    {
        name: "بيتزا فراخ باربكيو",
        price: 165,
        cat: "بيتزا",
        img: "assets/menu/pizza-bbq-chicken.jpg",
        desc: "قطع فراخ مشوية مع صوص باربكيو مدخن وموتزاريلا."
    },
    {
        name: "بيتزا أربع أجبان",
        price: 155,
        cat: "بيتزا",
        img: "assets/menu/pizza-cheese.jpg",
        desc: "موتزاريلا وشيدر وبارميزان وجبنة كريمي على عجينة طرية."
    },
    {
        name: "شاورما فراخ",
        price: 85,
        cat: "ساندوتشات",
        img: "assets/menu/shawarma-chicken.jpg",
        desc: "شاورما فراخ متبلة مع طحينة ومخلل وبطاطس محمرة في خبز صاج."
    },
    {
        name: "ساندوتش كفتة",
        price: 95,
        cat: "ساندوتشات",
        img: "assets/menu/sandwich-kofta.jpg",
        desc: "كفتة لحم مشوية مع طحينة وسلطة خضرا في خبز بلدي."
    },
    {
        name: "برجر لحم",
        price: 110,
        cat: "ساندوتشات",
        img: "assets/menu/burger-beef.jpg",
        desc: "قطعة لحم بقري 150 جرام وجبنة شيدر وخس وطماطم مع بطاطس."
    },
    {
        name: "وجبة فراخ مشوية",
        price: 210,
        cat: "وجبات",
        img: "assets/menu/meal-grilled-chicken.jpg",
        desc: "نص فرخة مشوية على الفحم مع أرز بالشعرية وسلطة."
    },
    {
        name: "وجبة مشويات مشكلة",
        price: 260,
        cat: "وجبات",
        img: "assets/menu/meal-mixed-grill.jpg",
        desc: "سيخ كفتة وسيخ شيش طاووق وسيخ شيش لحم مع أرز وسلطة."
    },
    {
        name: "وجبة كفتة مشوية",
        price: 195,
        cat: "وجبات",
        img: "assets/menu/meal-kofta.jpg",
        desc: "أربع قطع كفتة مشوية مع أرز وسلطة وطحينة."
    },
    {
        name: "شيش طاووق",
        price: 150,
        cat: "وجبات",
        img: "assets/menu/shish-tawook.jpg",
        desc: "سيخين شيش طاووق متبلين مع عيش وطحينة."
    },
    {
        name: "عصير مانجو",
        price: 40,
        cat: "مشروبات",
        img: "assets/menu/juice-mango.jpg",
        desc: "عصير مانجو طبيعي من غير سكر مضاف."
    },
    {
        name: "عصير برتقال",
        price: 35,
        cat: "مشروبات",
        img: "assets/menu/juice-orange.jpg",
        desc: "برتقال طازج معصور في المحل."
    },
    {
        name: "مشروب غازي",
        price: 20,
        cat: "مشروبات",
        img: "assets/menu/soft-drink.jpg",
        desc: "كانز 330 مل ساقع."
    }
];

/* =======================
   مخزن الطلبات (Demo orders)
   الطلبات بتتحفظ في المتصفح بس، ومش بتتبعت لأي مطعم
======================= */

window.SalsaDemoOrders = {
    key: "salsaDemoOrders",

    all: function () {
        try {
            return JSON.parse(localStorage.getItem(this.key)) || {};
        } catch (err) {
            return {};
        }
    },

    save: function (order) {
        const orders = this.all();
        orders[order.code] = order;
        localStorage.setItem(this.key, JSON.stringify(orders));
    },

    find: function (code) {
        const orders = this.all();
        return orders[String(code).trim().toUpperCase()] || null;
    },

    setStatus: function (code, status) {
        const order = this.find(code);
        if (!order) return;
        order.status = status;
        this.save(order);
    }
};
