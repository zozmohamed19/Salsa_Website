const socket = io("http://localhost:3000");
let salsaData = []; // لتخزين المنتجات للفلتر السريع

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
        const res = await fetch("http://localhost:3000/products");
        salsaData = await res.json();
        drawItems(salsaData);
    } catch(err) {
        console.error("خطأ في الاتصال بالسيرفر");
    }
}

function drawItems(data) {
    const menu = document.getElementById('menu');
    if(!menu) return;

    menu.innerHTML = data.map(item => `
        <div class="bg-white rounded-[2rem] p-4 shadow-sm hover:shadow-xl transition-all border border-gray-50 group">
            <div class="relative overflow-hidden rounded-2xl mb-3">
                <img src="${item.img}" class="w-full h-44 object-cover group-hover:scale-110 transition-transform duration-500">
            </div>
            <h3 class="text-xl font-bold text-gray-800">${item.name}</h3>
            <div class="flex justify-between items-center mt-3">
                <span class="text-red-600 font-black text-lg">${item.price} <small class="text-xs">ج.م</small></span>
                <button onclick="addToCart('${item.name}',${item.price})" 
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

function toggleCart() {
    document.getElementById('cartDrawer')?.classList.toggle('translate-x-full');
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
        await fetch("http://localhost:3000/order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderData)
        });
        localStorage.setItem("lastOrder", JSON.stringify(orderData));
        window.location.href = "invoice.html";
    } catch(err) {
        alert("مشكلة في السيرفر، حاول تاني");
    }
}

function trackOrder() {
    const code = document.getElementById("track_code").value;
    fetch("http://localhost:3000/track/" + code)
    .then(res => res.json())
    .then(order => {
        if(!order || order.error) {
            document.getElementById("track_status").innerText = "❌ الطلب غير موجود";
        } else {
            localStorage.setItem("lastOrder", JSON.stringify(order));
            window.location.href = "invoice.html";
        }
    });
}

function openInvoice(code) {
    fetch("http://localhost:3000/track/" + code)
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
    fetch("http://localhost:3000/update-status", {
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