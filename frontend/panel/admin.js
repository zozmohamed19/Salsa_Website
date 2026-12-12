// اتصال السيرفر والـ Socket (أو وضع الديمو من غير سيرفر)
const API_BASE = (window.SALSA_CONFIG && window.SALSA_CONFIG.apiBase) || "";
const DEMO_MODE = !API_BASE;
const socket = (typeof io === "function") ? io(API_BASE) : { on: function() {} };

// مسار الصور في الديمو نسبي لمجلد panel
const demoImg = (path) => DEMO_MODE ? "../" + path : path;

// تهيئة اللوحة أول ما تفتح
window.onload = () => {
    loadProducts();
    loadOrders();
};

// صوت الإشعار
function playNotification() {
    const audio = new Audio("./notification.mp3");
    // الـ catch عشان لو المتصفح منع الصوت التلقائي ميهنجش الموقع
    audio.play().catch(() => console.log("الصوت محتاج تفاعل من المستخدم أولاً"));
}

/* =========================
   1. إدارة المنتجات (Products)
========================= */

async function loadProducts() {
    try {
        const data = DEMO_MODE ? (window.SALSA_DEMO_PRODUCTS || []) : await (await fetch(API_BASE + "/products")).json();

        const container = document.getElementById("products");
        if (!container) return;

        container.innerHTML = data.map(p => `
            <div class="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
                <div class="flex items-center gap-4">
                    <img src="${demoImg(p.img)}" class="w-16 h-16 object-cover rounded-xl border" onerror="this.src='../assets/menu/placeholder.svg'">
                    <div>
                        <p class="font-bold text-gray-800 text-lg">${p.name}</p>
                        <p class="text-red-600 font-black">${p.price} <small>ج.م</small></p>
                        <p class="text-xs text-gray-400 mt-1">قسم: ${p.cat}</p>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="editProduct('${p.name}')" class="bg-yellow-100 hover:bg-yellow-400 text-yellow-800 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition">
                        تعديل <i class="fas fa-pen text-xs ml-1"></i>
                    </button>
                    <button onclick="deleteProduct('${p.name}')" class="bg-red-50 hover:bg-red-600 text-red-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition">
                        حذف <i class="fas fa-trash text-xs ml-1"></i>
                    </button>
                </div>
            </div>
        `).join("");
    } catch (err) {
        console.error("خطأ في تحميل المنتجات:", err);
    }
}

// في الديمو مفيش سيرفر يحفظ التعديلات، فبنوضح ده للمستخدم
function demoLocked() {
    alert("النسخة التجريبية للعرض بس: إضافة وتعديل وحذف الأصناف محتاجة السيرفر الحقيقي");
}

async function addProduct() {
    if (DEMO_MODE) return demoLocked();

    const name = document.getElementById("name").value.trim();
    const price = document.getElementById("price").value.trim();
    const img = document.getElementById("img").value.trim();
    let cat = document.getElementById("catSelect").value;

    if (cat === "new") {
        cat = document.getElementById("newCat").value.trim();
    }

    if (!name || !price || !cat) return alert("⚠️ من فضلك أكمل كل البيانات");
    if (isNaN(price)) return alert("⚠️ السعر لازم يكون رقم");

    try {
        const res = await fetch(API_BASE + "/products");
        const products = await res.json();
        
        if (products.find(p => p.name.toLowerCase() === name.toLowerCase())) {
            return alert("⚠️ المنتج ده موجود قبل كدة");
        }

        await fetch(API_BASE + "/add-product", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, price: Number(price), cat, img })
        });

        // تفريغ الحقول وتحديث القائمة
        document.getElementById("name").value = "";
        document.getElementById("price").value = "";
        document.getElementById("img").value = "";
        if(document.getElementById("newCat")) document.getElementById("newCat").value = "";
        
        loadProducts();
        alert("✅ تم إضافة المنتج بنجاح");
    } catch (err) {
        alert("❌ حدث خطأ أثناء الإضافة");
    }
}

async function deleteProduct(name) {
    if (DEMO_MODE) return demoLocked();
    if(!confirm(`متأكد إنك عايز تحذف "${name}"؟`)) return;
    try {
        await fetch(API_BASE + "/delete-product/" + encodeURIComponent(name), { method: "DELETE" });
        loadProducts();
    } catch(err) {
        alert("❌ فشل الحذف");
    }
}

async function editProduct(name) {
    if (DEMO_MODE) return demoLocked();
    const newName = prompt("اسم المنتج الجديد:", name);
    if (!newName) return;
    const newPrice = prompt("السعر الجديد:");
    if (!newPrice || isNaN(newPrice)) return alert("السعر غير صحيح");
    const newCat = prompt("القسم:");
    const newImg = prompt("رابط الصورة الجديد:");

    try {
        await fetch(API_BASE + "/update-product/" + encodeURIComponent(name), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName, price: Number(newPrice), cat: newCat, img: newImg })
        });
        loadProducts();
    } catch(err) {
        alert("❌ فشل التعديل");
    }
}

function toggleNewCategory() {
    const select = document.getElementById("catSelect").value;
    const newInput = document.getElementById("newCat");
    if(!newInput) return;
    
    if (select === "new") {
        newInput.classList.remove("hidden");
    } else {
        newInput.classList.add("hidden");
    }
}

/* =========================
   2. إدارة الطلبات (Orders & Socket)
========================= */

async function loadOrders() {
    try {
        const data = DEMO_MODE ? Object.values(window.SalsaDemoOrders.all()) : await (await fetch(API_BASE + "/orders")).json();
        
        const container = document.getElementById("orders");
        if(container) container.innerHTML = ""; // تفريغ القديم
        
        // هنا حلينا مشكلة المابنج (Loop)
        data.forEach(order => renderOrderCard(order));
    } catch (err) {
        console.error("خطأ في تحميل الطلبات:", err);
    }
}

// دالة موحدة لرسم كارت الطلب (عشان الجديد والقديم يبقوا نفس الشكل)
function renderOrderCard(order, isNew = false) {
    const container = document.getElementById("orders");
    if (!container) return;

    const div = document.createElement("div");
    // لو أوردر جديد بياخد لون أصفر خفيف كإشعار
    div.className = `p-5 rounded-2xl shadow-sm border mb-4 transition-all ${isNew ? 'bg-yellow-50 border-yellow-200 animate-pulse' : 'bg-white border-gray-100'}`;
    div.id = `order-${order.code}`;

    let itemsText = order.items ? order.items.map(i => i.name).join(" + ") : "لا توجد أصناف";

    div.innerHTML = `
        <div class="space-y-3">
            <div class="flex justify-between items-center border-b pb-2">
                <p class="font-black text-lg text-gray-800">
                    كود: <span onclick="openOrder('${order.code}')" class="text-blue-600 cursor-pointer underline hover:text-blue-800 transition">#${order.code}</span>
                </p>
                <span class="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-md">${order.time || 'الآن'}</span>
            </div>

            <div class="grid grid-cols-2 gap-2 text-sm">
                <p>👤 <span class="font-bold">${order.name}</span></p>
                <p>📞 <span class="font-bold">${order.phone}</span></p>
                <p class="col-span-2 text-gray-600">📍 ${order.address}</p>
            </div>

            <div class="bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200">
                <p class="text-red-600 font-bold text-sm">🍔 الأصناف:</p>
                <p class="font-bold text-gray-800">${itemsText}</p>
            </div>

            <div class="flex justify-between items-center pt-2">
                <p id="status-${order.code}" class="font-black text-sm px-3 py-1 rounded-full ${getStatusColor(order.status)}">
                    ${order.status || 'جديد'}
                </p>
            </div>

            <div class="flex gap-2 pt-2">
                <button onclick="updateStatus('${order.code}','تم التحضير')" class="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 px-3 py-2 rounded-xl text-sm font-bold flex-1 transition shadow-sm">
                    تحضير
                </button>
                <button onclick="updateStatus('${order.code}','خرج للتوصيل')" class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-bold flex-1 transition shadow-sm">
                    توصيل
                </button>
                <button onclick="updateStatus('${order.code}','تم التسليم')" class="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-xl text-sm font-bold flex-1 transition shadow-sm">
                    تسليم
                </button>
            </div>
        </div>
    `;

    container.prepend(div);
}

// لون الحالة بناءً على النص
function getStatusColor(status) {
    if(status === 'تم التحضير') return 'bg-yellow-100 text-yellow-700';
    if(status === 'خرج للتوصيل') return 'bg-blue-100 text-blue-700';
    if(status === 'تم التسليم') return 'bg-green-100 text-green-700';
    return 'bg-red-100 text-red-700'; // جديد
}

// استقبال الأوردرات المباشرة
socket.on("newOrder", (order) => {
    playNotification();
    renderOrderCard(order, true);
    
    // شيل تأثير النبض بعد 5 ثواني
    setTimeout(() => {
        const el = document.getElementById(`order-${order.code}`);
        if(el) {
            el.classList.remove('bg-yellow-50', 'border-yellow-200', 'animate-pulse');
            el.classList.add('bg-white', 'border-gray-100');
        }
    }, 5000);
});

// إرسال تحديث الحالة للسيرفر
async function updateStatus(code, status) {
    try {
        if (DEMO_MODE) {
            window.SalsaDemoOrders.setStatus(code, status);
        } else {
            await fetch(API_BASE + "/update-status", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code, status })
            });
        }

        const el = document.getElementById("status-" + code);
        if (el) {
            el.innerText = status;
            el.className = `font-black text-sm px-3 py-1 rounded-full ${getStatusColor(status)}`;
        }
    } catch(err) {
        alert("❌ فشل تحديث الحالة، تأكد من اتصال السيرفر.");
    }
}

/* =========================
   3. المودال (نافذة التفاصيل)
========================= */

function showPopup() {
    document.getElementById("orderPopup")?.classList.remove("hidden");
}

function closePopup() {
    document.getElementById("orderPopup")?.classList.add("hidden");
}

// جلب بيانات الأوردر وعرضها في البوب أب
async function openOrder(code) {
    try {
        const order = DEMO_MODE ? window.SalsaDemoOrders.find(code) : await (await fetch(API_BASE + "/track/" + encodeURIComponent(code))).json();
        
        if(!order || order.error) return alert("الطلب غير موجود");

        let itemsHTML = order.items.map(i => `
            <div class="flex justify-between border-b border-gray-100 py-3 text-sm">
                <span class="font-bold text-gray-700">${i.name}</span>
                <span class="text-red-600 font-bold bg-red-50 px-2 py-1 rounded">x${i.qty || 1}</span>
            </div>
        `).join("");

        document.getElementById("orderDetails").innerHTML = `
            <div class="text-center mb-6">
                <h2 class="text-3xl font-black text-red-600 mb-1">#${order.code}</h2>
                <p class="text-gray-400 text-sm font-bold">${order.time || ''}</p>
            </div>
            
            <div class="bg-gray-50 p-4 rounded-xl space-y-2 mb-4 text-sm">
                <p><i class="fas fa-user text-gray-400 ml-2"></i> <b>الاسم:</b> ${order.name}</p>
                <p><i class="fas fa-phone text-gray-400 ml-2"></i> <b>الموبايل:</b> ${order.phone}</p>
                <p><i class="fas fa-map-marker-alt text-gray-400 ml-2"></i> <b>العنوان:</b> ${order.address}</p>
            </div>

            <div class="mb-4">
                ${itemsHTML}
            </div>

            <div class="flex justify-between items-center bg-red-600 text-white p-4 rounded-xl">
                <span class="font-bold">الإجمالي:</span>
                <span class="text-xl font-black">${order.total} ج.م</span>
            </div>
        `;

        const modal = document.getElementById("orderModal");
        modal.classList.remove("hidden");
        modal.classList.add("flex");
        
    } catch(err) {
        alert("مشكلة في جلب تفاصيل الطلب");
    }
}

function closeOrder() {
    const modal = document.getElementById("orderModal");
    if(modal) {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }
}

// قفل المودال لو ضغطت بره الصندوق
window.addEventListener('click', (e) => {
    const modal = document.getElementById("orderModal");
    if (e.target === modal) closeOrder();
});