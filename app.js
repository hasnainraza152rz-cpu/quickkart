// Firebase Config (replace with your own)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getDatabase, ref, push } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } 
  from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";

let app = initializeApp(firebaseConfig);
let db = getDatabase(app);
let auth = getAuth(app);
let provider = new GoogleAuthProvider();
let currentUser = null;

document.getElementById("login-btn").onclick = () => {
  signInWithPopup(auth, provider).catch(err => console.error(err));
};

document.getElementById("logout-btn").onclick = () => {
  signOut(auth).catch(err => console.error(err));
};

onAuthStateChanged(auth, user => {
  if (user) {
    currentUser = user;
    document.getElementById("user-info").textContent = `Hello, ${user.displayName}`;
    document.getElementById("login-btn").style.display = "none";
    document.getElementById("logout-btn").style.display = "inline-block";
  } else {
    currentUser = null;
    document.getElementById("user-info").textContent = "";
    document.getElementById("login-btn").style.display = "inline-block";
    document.getElementById("logout-btn").style.display = "none";
  }
});

let cart = [];

function addToCart(product, price) {
  cart.push({ product, price });
  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const total = document.getElementById("total");
  cartItems.innerHTML = "";
  let sum = 0;
  cart.forEach((item, index) => {
    sum += item.price;
    const li = document.createElement("li");
    li.textContent = item.product + " - $" + item.price;
    cartItems.appendChild(li);
  });
  total.textContent = "Total: $" + sum.toFixed(2);
}

function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }
  const order = { items: cart, date: new Date().toISOString() };
  if (currentUser) order.userId = currentUser.uid;
  saveOrder(order);
  cart = [];
  renderCart();
  alert("Order placed successfully!");
}

function saveOrder(order) {
  try {
    const orderRef = ref(db, "orders");
    push(orderRef, order);
    console.log("Order saved to Firebase:", order);
  } catch (e) {
    console.error("Error saving to Firebase:", e);
    saveOrderLocal(order);
  }
}

function saveOrderLocal(order) {
  let localOrders = JSON.parse(localStorage.getItem("orders") || "[]");
  localOrders.push(order);
  localStorage.setItem("orders", JSON.stringify(localOrders));
  console.log("Order saved locally:", order);
}

function syncLocalOrders() {
  let localOrders = JSON.parse(localStorage.getItem("orders") || "[]");
  localOrders.forEach(order => {
    const orderRef = ref(db, "orders");
    push(orderRef, order);
  });
  if (localOrders.length > 0) {
    console.log("Synced local orders to Firebase.");
    localStorage.removeItem("orders");
  }
}
syncLocalOrders();