// --- 0. إعدادات الاتصال (ديمو من غير سيرفر / أو سيرفر حقيقي) ---
const API_BASE = (window.SALSA_CONFIG && window.SALSA_CONFIG.apiBase) || "";
const DEMO_MODE = !API_BASE;
const socket = (typeof io === "function") ? io(API_BASE) : { on: function() {} };
let salsaData = []; // لتخزين المنتجات للفلتر السريع

// شريط التنبيه إن الموقع شغال ببيانات تجريبية
if (DEMO_MODE) {
    const banner = document.getElementById("demoBanner");
    if (banner) banner.classList.remove("hidden");
}

// --- 1. التحكم في النافذة (UI Toggles) ---
function openTrack() {
    document.getElementById("trackOverlay").classList.remove("hidden");
    document.getElementById("trackOverlay").classList.add("flex");
}

function closeTrack() {
    document.getElementById("trackOverlay").classList.add("hidden");
    document.getElementById("trackOverlay").classList.remove("flex");
}

// قفل التتبع عند الضغط خارج الصندوق (Overlay)
document.getElementById("trackOverlay").addEventListener("click", function(e) {
    if(e.target === this) closeTrack();
});

// --- 2. إدارة الطلبات (Admin & Socket) ---
socket.on("newOrder", (order) => {
    const container = document.getElementById("orders");
    if(!container) return;

    const div = document.createElement("div");
    div.className = "order-card animate-fade mb-4"; // استخدام الـ CSS الاحترافي
    div.innerHTML = `
        <div class="space-y-2">
            <div class="flex justify-between">
                <p class="order-code cursor-pointer underline" onclick="openInvoice('${order.code}')">#${order.code}</p>
                <span id="status-${order.code}" class="status status-new">${order.status}</span>
            </div>
            <p class="text-sm font-bold">👤 ${order.name} | 📞 ${order.phone}</p>
            <p class="text-xs text-gray-500">📍 ${order.address}</p>
            <p class="text-red-600 font-bold py-2 border-y border-dashed border-gray-100">🍔 ${order.items.map(i=>i.name).join(" + ")}</p>
            
            <div class="flex gap-2 pt-2">
                <button onclick="updateStatus('${order.code}','تحت التجهيز')" class="admin-btn btn-cook flex-1">تجهيز</button>
                <button onclick="updateStatus('${order.code}','خرج للتوصيل')" class="admin-btn btn-delivery flex-1">توصيل</button>
                <button onclick="updateStatus('${order.code}','تم التسليم')" class="admin-btn btn-done flex-1">تم</button>
            </div>
        </div>
    `;
    container.prepend(div);
});

// --- 3. نظام الدخول (Login Flow) ---
function openLogin() {
    document.getElementById('initialOptions')?.classList.add('hidden');
    document.getElementById('loginForm')?.classList.remove('hidden');
}

function closeLogin() {
    document.getElementById('loginForm')?.classList.add('hidden');
    document.getElementById('initialOptions')?.classList.remove('hidden');
}

function submitLogin() {
    const n = document.getElementById('in_name').value;
    const p = document.getElementById('in_phone').value;
    const pass = document.getElementById('in_pass').value;

    if(p === "01002849214" && pass === "admin") {
        enterAdmin();
    } else {
        if(n.length < 2 || p.length < 10) return alert("من فضلك دخل بيانات صحيحة");
        enterSite(n, p);
    }
}

function enterSite(name, phone) {
    // تعبئة بيانات الفورم أوتوماتيكياً
    if(document.getElementById('final_name')) document.getElementById('final_name').value = name;
    if(document.getElementById('final_phone')) document.getElementById('final_phone').value = phone;

    document.getElementById('welcomeScreen')?.classList.add('fade-out');
    setTimeout(() => {
        document.getElementById('welcomeScreen')?.classList.add('hidden');
        document.getElementById('mainSite')?.classList.remove('hidden');
        initMenu();
    }, 500);
}

function enterAdmin() {
    document.getElementById('welcomeScreen')?.classList.add('hidden');
    document.getElementById('mainSite')?.classList.remove('hidden');
    document.getElementById('adminPanel')?.classList.remove('hidden');
    loadOrders();
}

// --- 4. المنيو والمنتجات (Menu Logic) ---
async function initMenu() {
    try {
        if (DEMO_MODE) {
            // ديمو: الأصناف جاية من ملف demo-data.js
            salsaData = window.SALSA_DEMO_PRODUCTS || [];
        } else {
            const res = await fetch(API_BASE + "/products");
            salsaData = await res.json();
        }
        drawCategories(salsaData);
        drawItems(salsaData);
    } catch(err) {
        console.error("خطأ في تحميل المنيو", err);
        const menu = document.getElementById('menu');
        if(menu) menu.innerHTML = `<p class="col-span-full text-center py-20 text-gray-400 font-bold">مش قادرين نجيب المنيو دلوقتي.. جرب تحدّث الصفحة</p>`;
    }
}

// رسم أقسام المنيو من نفس بيانات الأصناف
function drawCategories(data) {
    const cats = document.getElementById('cats');
    if(!cats) return;

    const list = ['الكل'].concat(Array.from(new Set(data.map(i => i.cat))));
    cats.innerHTML = list.map((c, idx) => `
        <button onclick="filterItems('${c}', this)" class="px-5 py-2 rounded-xl whitespace-nowrap hover:bg-gray-50 transition ${idx === 0 ? 'category-active' : ''}">${c}</button>
    `).join("");
}

function drawItems(data) {
    const menu = document.getElementById('menu');
    if(!menu) return;

    if(!data.length) {
        menu.innerHTML = `<p class="col-span-full text-center py-20 text-gray-400 font-bold">مفيش أصناف في القسم ده</p>`;
        return;
    }

    menu.innerHTML = data.map(item => `
        <div onclick="openItem('${item.name}')" class="bg-white rounded-[2rem] p-4 shadow-sm hover:shadow-xl transition-all border border-gray-50 group cursor-pointer">
            <div class="relative overflow-hidden rounded-2xl mb-3">
                <img src="${item.img}" onerror="this.onerror=null; this.src='assets/menu/placeholder.svg'" class="w-full h-44 object-cover group-hover:scale-110 transition-transform duration-500">
            </div>
            <h3 class="text-xl font-bold text-gray-800 leading-snug min-h-[3.5rem]">${item.name}</h3>
            <div class="flex justify-between items-center mt-3">
                <span class="text-red-600 font-black text-lg">${item.price} <small class="text-xs">ج.م</small></span>
                <button onclick="event.stopPropagation(); addToCart('${item.name}',${item.price})" 
                        class="bg-red-600 text-white w-10 h-10 rounded-xl shadow-lg shadow-red-100 hover:bg-red-700 transition active:scale-90">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        </div>
    `).join("");
}

function filterItems(c, btn) {
    document.querySelectorAll('#cats button').forEach(b => b.classList.remove('category-active'));
    btn.classList.add('category-active');
    
    const filtered = (c === 'الكل') ? salsaData : salsaData.filter(i => i.cat === c);
    drawItems(filtered);
}

// --- 4.1 تفاصيل الصنف (Item details) ---
function openItem(name) {
    const item = salsaData.find(i => i.name === name);
    if(!item) return;

    document.getElementById('itemImg').src = item.img;
    document.getElementById('itemCat').innerText = item.cat;
    document.getElementById('itemName').innerText = item.name;
    document.getElementById('itemDesc').innerText = item.desc || '';
    document.getElementById('itemPrice').innerText = item.price;
    document.getElementById('itemAdd').onclick = function() {
        addToCart(item.name, item.price);
        closeItem();
    };

    const overlay = document.getElementById('itemOverlay');
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
}

function closeItem() {
    const overlay = document.getElementById('itemOverlay');
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
}

document.getElementById('itemOverlay')?.addEventListener('click', function(e) {
    if(e.target === this) closeItem();
});

// --- 5. سلة المشتريات (Cart Logic) ---
let myCart = [];

function addToCart(n, p) {
    myCart.push({ name: n, price: p });
    updateCart();
    if(myCart.length === 1) toggleCart();
}

function removeItem(idx) {
    myCart.splice(idx, 1);
    updateCart();
}

function updateCart() {
    const cartCount = document.getElementById('cart-count');
    if(cartCount) cartCount.innerText = myCart.length;

    const total = myCart.reduce((acc, i) => acc + i.price, 0);
    if(document.getElementById('final_total')) document.getElementById('final_total').innerText = total;

    const list = document.getElementById('cartList');
    if(!list) return;

    if(myCart.length > 0) {
        document.getElementById('cartForm').classList.remove('hidden');
        list.innerHTML = myCart.map((i, idx) => `
            <div class="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <span class="font-bold text-gray-700">${i.name}</span>
                <button onclick="removeItem(${idx})" class="text-red-400 hover:text-red-600 transition">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `).join('');
    } else {
        list.innerHTML = `<p class="text-center py-20 text-gray-400">السلة فاضية.. جعت ولا إيه؟ 🍕</p>`;
        document.getElementById('cartForm').classList.add('hidden');
    }
}

// --- 6. الأوامر النهائية (Actions) ---
async function finishOrder() {
    const n = document.getElementById('final_name').value;
    const p = document.getElementById('final_phone').value;
    const a = document.getElementById('final_addr').value;

    if(!n || !p || !a) return alert("كمل بيانات التوصيل يا بطل");

    const orderCode = "ORD" + Math.floor(1000 + Math.random() * 9000);
    const orderData = {
        code: orderCode,
        time: new Date().toLocaleTimeString('ar-EG'),
        name: n, phone: p, address: a,
        items: myCart,
        total: myCart.reduce((acc,i)=>acc+i.price,0),
        status: "جديد"
    };

    try {
        if (DEMO_MODE) {
            // ديمو: الطلب بيتخزن في المتصفح بدل السيرفر
            window.SalsaDemoOrders.save(orderData);
        } else {
            await fetch(API_BASE + "/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData)
            });
        }
        localStorage.setItem("lastOrder", JSON.stringify(orderData));
        window.location.href = "invoice.html";
    } catch(err) {
        alert("مشكلة في الاتصال، حاول تاني");
    }
}

function trackOrder() {
    const code = document.getElementById("track_code").value.trim().toUpperCase();
    if(!code) return;

    if (DEMO_MODE) {
        const order = window.SalsaDemoOrders.find(code);
        if(!order) {
            document.getElementById("track_status").innerText = "❌ الطلب غير موجود";
        } else {
            localStorage.setItem("lastOrder", JSON.stringify(order));
            window.location.href = "invoice.html";
        }
        return;
    }

    fetch(API_BASE + "/track/" + encodeURIComponent(code))
    .then(res => res.json())
    .then(order => {
        if(!order || order.error) {
            document.getElementById("track_status").innerText = "❌ الطلب غير موجود";
        } else {
            localStorage.setItem("lastOrder", JSON.stringify(order));
            window.location.href = "invoice.html";
        }
    })
    .catch(() => document.getElementById("track_status").innerText = "❌ مش قادرين نوصل للسيرفر");
}

function openInvoice(code) {
    if (DEMO_MODE) {
        const order = window.SalsaDemoOrders.find(code);
        if(!order) return alert("الطلب غير موجود");
        localStorage.setItem("lastOrder", JSON.stringify(order));
        window.location.href = "invoice.html";
        return;
    }

    fetch(API_BASE + "/track/" + encodeURIComponent(code))
    .then(res => res.json())
    .then(order => {
        localStorage.setItem("lastOrder", JSON.stringify(order));
        window.location.href = "invoice.html";
    });
}

async function updateStatus(code, status) {
    // تحديث الحالة في الواجهة
    const el = document.getElementById("status-" + code);
    if(el) {
        el.innerText = status;
        el.className = "status " + (status === "تم التسليم" ? "status-done" : "status-cooking");
    }
    // إرسال للسيرفر
    if (DEMO_MODE) {
        window.SalsaDemoOrders.setStatus(code, status);
        return;
    }

    fetch(API_BASE + "/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, status })
    });
}

function loadOrders() {
    const container = document.getElementById("orders");
    if(!container) return;
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    if(orders.length === 0) {
        container.innerHTML = "<p class='text-center py-10 text-gray-400'>لا توجد طلبات سابقة</p>";
        return;
    }
    // رسم الطلبات المخزنة لو حبيت
}