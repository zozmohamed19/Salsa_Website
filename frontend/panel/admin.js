// اتصال Socket
const socket = io("http://localhost:3000");


// صوت الإشعار
function playNotification(){
const audio = new Audio("./notification.mp3");
audio.play().catch(()=>{});
}


let newOrdersCount = 0;

// تحميل البيانات أول ما الصفحة تفتح
loadProducts();
loadOrders();

/* =========================
   PRODUCTS
========================= */

// تحميل المنتجات
async function loadProducts(){

const res = await fetch("http://localhost:3000/products");

const data = await res.json();

showOrder(order);

document.getElementById("products").innerHTML =
data.map(p=>`

<div class="flex items-center justify-between bg-gray-50 p-3 rounded-xl">

<div class="flex items-center gap-3">

<img src="${p.img}" 
class="w-14 h-14 object-cover rounded-lg">

<div>
<p class="font-bold">${p.name}</p>
<p class="text-red-600">${p.price} ج.م</p>
</div>

</div>

<div class="flex gap-2">

<button onclick="editProduct('${p.name}')"
class="bg-yellow-400 px-3 py-1 rounded-lg">
تعديل
</button>

<button onclick="deleteProduct('${p.name}')"
class="bg-red-600 text-white px-3 py-1 rounded-lg">
حذف
</button>

</div>

</div>

`).join("");

}


// إضافة منتج
async function addProduct(){

const name = document.getElementById("name").value.trim();
const price = document.getElementById("price").value.trim();
const img = document.getElementById("img").value.trim();

let cat = document.getElementById("catSelect").value;

// لو اختار قسم جديد
if(cat === "new"){
cat = document.getElementById("newCat").value.trim();
}

if(!name || !price || !cat){
alert("اكمل كل البيانات");
return;
}

// التأكد أن السعر رقم
if(isNaN(price)){
alert("السعر لازم يكون رقم");
return;
}

// جلب المنتجات للتأكد من التكرار
const res = await fetch("http://localhost:3000/products");
const products = await res.json();

const exists = products.find(p => p.name.toLowerCase() === name.toLowerCase());

if(exists){
alert("المنتج موجود بالفعل");
return;
}

const product = {
name,
price:Number(price),
cat,
img
};

await fetch("http://localhost:3000/add-product",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body: JSON.stringify(product)
});

// تحديث القائمة
loadProducts();

// تفريغ الحقول
document.getElementById("name").value="";
document.getElementById("price").value="";
document.getElementById("img").value="";
document.getElementById("newCat").value="";
document.getElementById("catSelect").value="";

}


// حذف منتج
async function deleteProduct(name){

await fetch("http://localhost:3000/delete-product/"+name,{

method:"DELETE"

});

loadProducts();

}


// تعديل منتج
async function editProduct(name){

const newName = prompt("اسم المنتج الجديد");
const newPrice = prompt("السعر الجديد");
const newCat = prompt("القسم");
const newImg = prompt("رابط الصورة");

const product = {

name:newName,
price:newPrice,
cat:newCat,
img:newImg

};

await fetch("http://localhost:3000/update-product/"+name,{

method:"PUT",

headers:{
"Content-Type":"application/json"
},

body: JSON.stringify(product)

});

loadProducts();

}


/* =========================
   ORDERS
========================= */


// تحميل الطلبات القديمة
async function loadOrders(){

const res = await fetch("http://localhost:3000/orders");

const data = await res.json();

showOrder(data);

}


// عرض الطلبات
function showOrder(order){

const container = document.getElementById("orders");

const div = document.createElement("div");

div.className = "order-card";

div.innerHTML = `

<div class="flex justify-between">

<p class="order-code">
${order.code}
</p>

<p class="text-gray-400 text-sm">
${order.time}
</p>

</div>

<p class="text-sm text-gray-600">
${order.name}
</p>

<span class="status status-new">
${order.status}
</span>

`;

container.prepend(div);

}


/* =========================
   SOCKET (طلبات م  باشرة)
========================= */


socket.on("newOrder",(order)=>{

notifySound.currentTime = 0;
notifySound.play().catch(()=>{});

const container = document.getElementById("orders");

const div = document.createElement("div");

div.className="bg-yellow-50 p-4 rounded-xl shadow border";

div.innerHTML=`

<div class="space-y-2">

<p class="font-bold text-lg">
كود الطلب:
<span onclick="openInvoice('${order.code}')"
class="text-blue-600 cursor-pointer underline">
${order.code}
</span>
</p>

<p>👤 ${order.name}</p>

<p>📞 ${order.phone}</p>

<p>📍 ${order.address}</p>

<p class="text-red-600 font-bold">
🍔 ${order.items.map(i=>i.name).join(" + ")}
</p>

<p id="status-${order.code}" class="font-bold text-orange-600">
الحالة: ${order.status}
</p>

<div class="flex gap-2 pt-2">

<button onclick="updateStatus('${order.code}','تم التحضير')"
class="bg-yellow-400 px-3 py-1 rounded-lg text-sm font-bold">

تم التحضير

</button>

<button onclick="updateStatus('${order.code}','خرج للتوصيل')"
class="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm font-bold">

خرج للتوصيل

</button>

<button onclick="updateStatus('${order.code}','تم التسليم')"
class="bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-bold">

تم التسليم

</button>

</div>

</div>
`;

container.prepend(div);

playNotification();

})


function toggleNewCategory(){

const select = document.getElementById("catSelect").value;

const newInput = document.getElementById("newCat");

if(select === "new"){
newInput.classList.remove("hidden");
}else{
newInput.classList.add("hidden");
}

}

function finishOrder(id){

const orderDiv = document.getElementById(id);

orderDiv.remove();

// تقليل العداد
if(newOrdersCount > 0){
newOrdersCount--;
}

document.getElementById("ordersCount").innerText = newOrdersCount;

}


function setPreparing(id){

document.getElementById("status_"+id).innerText =
"الحالة: جاري التحضير";

}

function setDelivery(id){

document.getElementById("status_"+id).innerText =
"الحالة: خرج للتوصيل";

finishOrder("order_"+id);

}

function showPopup(){

document.getElementById("orderPopup").classList.remove("hidden");

}

function closePopup(){

document.getElementById("orderPopup").classList.add("hidden");

}


function openOrder(order){

let itemsHTML = "";

order.items.forEach(i=>{

itemsHTML += `
<div class="flex justify-between border-b py-2">

<span>${i.name}</span>

<span>x${i.qty || 1}</span>

</div>
`;

});

document.getElementById("orderDetails").innerHTML = `

<h2 class="text-2xl font-bold text-red-600 mb-2">
${order.code}
</h2>

<p class="text-gray-500 mb-4">
${order.time}
</p>

<p><b>الاسم:</b> ${order.name}</p>

<p><b>التليفون:</b> ${order.phone}</p>

<p><b>العنوان:</b> ${order.address}</p>

<hr class="my-3">

${itemsHTML}

<hr class="my-3">

<p class="text-red-600 font-bold">
الإجمالي: ${order.total}
</p>

`;

document.getElementById("orderModal").classList.remove("hidden");

}

function closeOrder(){

document.getElementById("orderModal").classList.add("hidden");

document.getElementById("orderModal").onclick = function(e){

if(e.target.id === "orderModal"){

closeOrder();

}

}

}


function setPreparing(order){

order.status = "جاري التحضير";

}

function setStatus(code,status){

const el = document.getElementById("status-"+code);

if(el){
el.innerText = status;
}

}