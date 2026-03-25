const socket = io("http://localhost:3000");

function openTrack(){
document.getElementById("trackOverlay").classList.remove("hidden");
}

function closeTrack(){
document.getElementById("trackOverlay").classList.add("hidden");
}

const overlay = document.getElementById("trackOverlay");

overlay.addEventListener("click", function(e){

if(e.target === overlay){
closeTrack();
}

});

socket.on("newOrder",(order)=>{

const container = document.getElementById("orders");

if(!container) return;

const div = document.createElement("div");

div.className="p-4 bg-white rounded-xl shadow";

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

});



let myCart=[]


function openLogin(){
document.getElementById('initialOptions').classList.add('hidden')
document.getElementById('loginForm').classList.remove('hidden')
}


function closeLogin(){
document.getElementById('loginForm').classList.add('hidden')
document.getElementById('initialOptions').classList.remove('hidden')
}



function submitLogin(){

const n=document.getElementById('in_name').value
const p=document.getElementById('in_phone').value
const pass=document.getElementById('in_pass').value


if(p==="01002849214" && pass==="admin"){

enterAdmin()

}else{

if(n.length<2||p.length<10)
return alert("من فضلك دخل بيانات صحيحة")

enterSite(n,p)

}

}



function enterSite(name, phone){

const nameInput = document.getElementById('final_name');
const phoneInput = document.getElementById('final_phone');

if(nameInput) nameInput.value = name === 'زائر' ? '' : name;
if(phoneInput) phoneInput.value = phone;

if(name !== 'زائر'){

const welcomeSpan = document.getElementById('userNameDisplay');

if(welcomeSpan){
welcomeSpan.innerText = `يا ${name.split(' ')[0]} نورت! 🍕`;
welcomeSpan.classList.remove('hidden');
}

}

const welcome = document.getElementById('welcomeScreen');
const main = document.getElementById('mainSite');

if(welcome) welcome.classList.add('fade-out');

setTimeout(()=>{

if(welcome) welcome.classList.add('hidden');
if(main) main.classList.remove('hidden');

initMenu();

},500)

}



function enterAdmin(){

document.getElementById('welcomeScreen').classList.add('fade-out')

setTimeout(()=>{

document.getElementById('welcomeScreen').classList.add('hidden')

document.getElementById('mainSite').classList.remove('hidden')

document.getElementById('adminPanel').classList.remove('hidden')

loadOrders()

},500)

}


async function initMenu(){

const res = await fetch("http://localhost:3000/products");

const data = await res.json();

drawItems(data);

}



function drawItems(data){

document.getElementById('menu').innerHTML =
data.map(item => `

<div class="bg-white rounded-[2rem] p-4 shadow">

<img src="${item.img}" class="w-full h-44 object-cover rounded-xl">

<h3 class="text-xl font-bold">${item.name}</h3>

<div class="flex justify-between">

<span class="text-red-600 font-bold">${item.price} ج.م</span>

<button onclick="addToCart('${item.name}',${item.price})"
class="bg-red-600 text-white px-3 py-1 rounded">
+
</button>

</div>

</div>

`).join("");

}



function filterItems(c,btn){

document.querySelectorAll('#cats button')
.forEach(b=>b.classList.remove('category-active'))

btn.classList.add('category-active')

drawItems(c==='الكل'?salsaData:salsaData.filter(i=>i.cat===c))

}



function addToCart(n,p){

myCart.push({name:n,price:p});

updateCart();

if(myCart.length === 1){
toggleCart();
}

}



function updateCart(){

const cartCount = document.getElementById('cart-count');
if(cartCount) cartCount.innerText = myCart.length;

const total = myCart.reduce((acc,i)=>acc+i.price,0);

const totalEl = document.getElementById('final_total');
if(totalEl) totalEl.innerText = total;

const list = document.getElementById('cartList');

if(!list) return;

if(myCart.length>0){

document.getElementById('cartForm').classList.remove('hidden');

list.innerHTML = myCart.map((i,idx)=>`

<div class="flex justify-between p-4 bg-gray-50 rounded-xl">

<span class="font-bold">${i.name}</span>

<button onclick="removeItem(${idx})"
class="text-red-500 font-bold">

حذف

</button>

</div>

`).join('');

}else{

list.innerHTML = `<p class="text-center py-20 text-gray-400">السلة فاضية</p>`;

document.getElementById('cartForm').classList.add('hidden');

}

}



function loadOrders(){

const container=document.getElementById("orders")

let orders=JSON.parse(localStorage.getItem("orders"))||[]

if(orders.length===0){

container.innerHTML="<p>لا يوجد طلبات</p>"
return

}

container.innerHTML=orders.map(o=>`

<div class="p-4 bg-white rounded-xl shadow">

<p class="font-bold">الاسم: ${o.name}</p>

<p>الموبايل: ${o.phone}</p>

<p>العنوان: ${o.address}</p>

<p class="text-red-600 font-bold">

${o.items.map(i=>i.name).join(" + ")}

</p>

</div>

`).join('')

}

function toggleCart(){

const drawer = document.getElementById('cartDrawer');

if(!drawer) return;

drawer.classList.toggle('translate-x-full');

}

async function finishOrder(){

const n = document.getElementById('final_name').value;
const p = document.getElementById('final_phone').value;
const a = document.getElementById('final_addr').value;

if(!n || !p || !a){
alert("كمل بيانات التوصيل");
return;
}

const orderCode = "ORD" + Math.floor(Math.random()*100000);

const total = myCart.reduce((acc,i)=>acc+i.price,0);

const orderData = {
code: orderCode,
time: new Date().toLocaleTimeString(),
name: n,
phone: p,
address: a,
items: myCart,
total: total,
status: "جديد"
};

// ارسال للسيرفر
try{

await fetch("http://localhost:3000/order",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify(orderData)
});

}catch(err){
console.log("server error",err);
}

// حفظ الفاتورة مؤقتا
localStorage.setItem("lastOrder", JSON.stringify(orderData));

// تحويل لصفحة الفاتورة
window.location.href = "invoice.html";

}

async function addProduct(){

const name = document.getElementById("p_name").value;
const price = document.getElementById("p_price").value;
const cat = document.getElementById("p_cat").value;
const img = document.getElementById("p_img").value;

const res = await fetch("http://localhost:3000/add-product",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
name,
price,
cat,
img
})
});

const data = await res.json();

alert(data.message);

initMenu();

}

function trackOrder(){

const code = document.getElementById("track_code").value;

fetch("http://localhost:3000/track/"+code)

.then(res => res.text())

.then(text => {

if(!text){

document.getElementById("track_status").innerText =
"❌ الطلب غير موجود";

return;

}

const order = JSON.parse(text);

// حفظ الطلب
localStorage.setItem("lastOrder", JSON.stringify(order));

// فتح الفاتورة
window.location.href = "invoice.html";

});

}


function openInvoice(code){

fetch("http://localhost:3000/track/"+code)

.then(res => res.json())

.then(order => {

if(!order){
alert("الطلب غير موجود");
return;
}

localStorage.setItem("lastOrder", JSON.stringify(order));

window.location.href = "invoice.html";

});

}   

function updateStatus(code,status){

const el = document.getElementById("status-"+code);

if(el){
el.innerText = "الحالة: " + status;
}

}