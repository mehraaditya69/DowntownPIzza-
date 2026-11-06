const pizzas = [
    {
        name: "Chicken Tikka",
        price: 500,
        category: "Non-Veg",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500"
    },
    {
        name: "Veg Supreme",
        price: 400,
        category: "Veg",
        image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=500"
    },
    {
        name: "Pepperoni",
        price: 600,
        category: "Non-Veg",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500"
    },
    {
        name: "Four Cheese",
        price: 550,
        category: "Cheese",
        image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=500"
    },
    {
        name: "Margherita",
        price: 450,
        category: "Veg",
        image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500"
    },
    {
        name: "Paneer Tikka",
        price: 480,
        category: "Veg",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500"
    },
    {
        name: "Mushroom Delight",
        price: 470,
        category: "Veg",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500"
    },
    {
        name: "BBQ Chicken",
        price: 580,
        category: "Non-Veg",
        image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500"
    },
    {
        name: "Buff Sausage",
        price: 520,
        category: "Non-Veg",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500"
    },
    {
        name: "Cheese Burst",
        price: 620,
        category: "Cheese",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500"
    }
];

const container = document.getElementById("pizzaContainer");
const search = document.getElementById("search");

const orderList = document.getElementById("orderList");
const totalAmount = document.getElementById("totalAmount");
const customerName = document.getElementById("customerName");
const customerAddress = document.getElementById("customerAddress");
const formError = document.getElementById("formError");
const payBtn = document.getElementById("payBtn");

const modal = document.getElementById("paymentModal");
const closeModal = document.getElementById("closeModal");
const modalSummary = document.getElementById("modalSummary");
const esewaImg = document.getElementById("esewaImg");

let selectedCategory = "All";

// cart: { "Pizza Name": quantity }
const cart = {};

/* ---------- MENU ---------- */

function displayPizzas() {

    const keyword = search.value.toLowerCase();

    const filtered = pizzas.filter(pizza => {

        const matchesName =
            pizza.name.toLowerCase().includes(keyword);

        const matchesCategory =
            selectedCategory === "All" ||
            pizza.category === selectedCategory;

        return matchesName && matchesCategory;
    });

    container.innerHTML = "";

    filtered.forEach(pizza => {

        container.innerHTML += `
            <div class="pizza-card">

                <img src="${pizza.image}" alt="${pizza.name}"
                     onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500'">

                <h3>${pizza.name}</h3>

                <p>${pizza.category}</p>

                <p class="price">
                    Rs. ${pizza.price}
                </p>

                <button onclick="addToCart('${pizza.name}')">
                    Add to Cart
                </button>

            </div>
        `;
    });

    if (filtered.length === 0) {
        container.innerHTML = "<p>No pizza found!</p>";
    }
}

function filterPizza(category, button) {

    selectedCategory = category;

    document.querySelectorAll(".filters button")
        .forEach(btn => btn.classList.remove("active"));

    button.classList.add("active");

    displayPizzas();
}

search.addEventListener("input", displayPizzas);

/* ---------- ORDERS ---------- */

function addToCart(name) {
    cart[name] = (cart[name] || 0) + 1;
    renderOrders();
}

function changeQty(name, change) {
    cart[name] = (cart[name] || 0) + change;

    if (cart[name] <= 0) {
        delete cart[name];
    }

    renderOrders();
}

function removeItem(name) {
    delete cart[name];
    renderOrders();
}

function getTotal() {
    let total = 0;

    for (const name in cart) {
        const pizza = pizzas.find(p => p.name === name);
        total += pizza.price * cart[name];
    }

    return total;
}

function renderOrders() {

    const names = Object.keys(cart);

    if (names.length === 0) {
        orderList.innerHTML =
            '<p class="empty">No pizzas added yet. Pick something from the menu above.</p>';
    } else {
        orderList.innerHTML = names.map(name => {
            const pizza = pizzas.find(p => p.name === name);
            const qty = cart[name];

            return `
                <div class="order-item">
                    <div class="order-name">
                        <strong>${name}</strong>
                        <small>Rs. ${pizza.price} each</small>
                    </div>

                    <div class="qty">
                        <button onclick="changeQty('${name}', -1)" aria-label="Decrease">−</button>
                        <span>${qty}</span>
                        <button onclick="changeQty('${name}', 1)" aria-label="Increase">+</button>
                    </div>

                    <div class="order-price">Rs. ${pizza.price * qty}</div>

                    <button class="remove" onclick="removeItem('${name}')" aria-label="Remove ${name}">&times;</button>
                </div>
            `;
        }).join("");
    }

    totalAmount.textContent = "Rs. " + getTotal();
}

/* ---------- CURRENT LOCATION ---------- */

const locBtn = document.getElementById("locBtn");
const locStatus = document.getElementById("locStatus");

let userLocation = null; // { lat, lng, link }

locBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        locStatus.textContent = "Your browser does not support location sharing.";
        return;
    }

    locBtn.disabled = true;
    locStatus.textContent = "Getting your exact location...";

    let best = null;     // most accurate reading so far
    let finished = false;
    let watchId = null;
    let timer = null;

    async function finish() {

        if (finished) return;
        finished = true;

        navigator.geolocation.clearWatch(watchId);
        clearTimeout(timer);

        if (!best) {
            locStatus.textContent = "Could not get your location. Please type your address.";
            locBtn.disabled = false;
            return;
        }

        const lat = best.coords.latitude.toFixed(6);
        const lng = best.coords.longitude.toFixed(6);
        const accuracy = Math.round(best.coords.accuracy);
        const link = "https://www.google.com/maps?q=" + lat + "," + lng;

        userLocation = { lat, lng, link, accuracy };

        // readable address (approximate); the map pin above is the exact point
        let address = "";
        try {
            const res = await fetch(
                "https://nominatim.openstreetmap.org/reverse?format=json&lat="
                + lat + "&lon=" + lng
            );
            const data = await res.json();
            address = data.display_name || "";
        } catch (err) {
            address = "";
        }

        customerAddress.value = address || ("Lat " + lat + ", Lng " + lng);
        formError.textContent = "";

        let message =
            'Location shared (accurate to about ' + accuracy + ' m). ' +
            '<a href="' + link + '" target="_blank" rel="noopener">View on map</a>';

        if (accuracy > 100) {
            message +=
                '<br>This device is not using GPS, so the pin may be off. ' +
                'For an exact pin, use your phone with Location turned on.';
        }

        locStatus.innerHTML = message;
        locBtn.disabled = false;
    }

    watchId = navigator.geolocation.watchPosition(
        position => {

            if (!best || position.coords.accuracy < best.coords.accuracy) {
                best = position;
            }

            locStatus.textContent =
                "Getting your exact location... (accuracy " +
                Math.round(best.coords.accuracy) + " m)";

            // good enough, like a GPS lock
            if (best.coords.accuracy <= 20) finish();
        },
        error => {

            if (best) {
                finish();
                return;
            }

            finished = true;
            navigator.geolocation.clearWatch(watchId);
            clearTimeout(timer);

            const messages = {
                1: "Location permission was denied. Allow it in your browser, or type your address.",
                2: "Could not find your location. Please type your address.",
                3: "Location request timed out. Please try again."
            };

            locStatus.textContent =
                messages[error.code] || "Could not get your location.";

            locBtn.disabled = false;
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );

    // stop waiting after 15 seconds and use the best reading we have
    timer = setTimeout(finish, 15000);
});

/* ---------- PAYMENT ---------- */

payBtn.addEventListener("click", () => {

    const name = customerName.value.trim();
    const address = customerAddress.value.trim();

    if (Object.keys(cart).length === 0) {
        formError.textContent = "Add at least one pizza to your order.";
        return;
    }

    if (!name) {
        formError.textContent = "Please enter your name.";
        customerName.focus();
        return;
    }

    if (!address) {
        formError.textContent = "Please enter your delivery address.";
        customerAddress.focus();
        return;
    }

    formError.textContent = "";
    document.getElementById("formSuccess").textContent = "";

    modalSummary.textContent =
        name + ", please pay Rs. " + getTotal() + ".";

    openModal();
});

function openModal() {
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
}

function hideModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
}

const paidBtn = document.getElementById("paidBtn");
const formSuccess = document.getElementById("formSuccess");

paidBtn.addEventListener("click", () => {

    const items = Object.keys(cart).map(name => {
        const pizza = pizzas.find(p => p.name === name);
        return { name: name, qty: cart[name], price: pizza.price };
    });

    if (items.length === 0) {
        hideModal();
        return;
    }

    let orders = [];
    try {
        orders = JSON.parse(localStorage.getItem("pizzaOrders") || "[]");
    } catch (err) {
        orders = [];
    }

    const nextId = orders.reduce((max, o) => Math.max(max, o.id), 0) + 1;

    orders.push({
        id: nextId,
        customer: customerName.value.trim(),
        address: customerAddress.value.trim(),
        locationLink: userLocation ? userLocation.link : "",
        locationAccuracy: userLocation ? userLocation.accuracy : null,
        items: items,
        total: getTotal(),
        status: "Pending",
        placedAt: new Date().toISOString()
    });

    try {
        localStorage.setItem("pizzaOrders", JSON.stringify(orders));
    } catch (err) {
        formError.textContent = "Could not save the order in this browser.";
        hideModal();
        return;
    }

    // reset the order form
    Object.keys(cart).forEach(name => delete cart[name]);
    customerName.value = "";
    customerAddress.value = "";
    userLocation = null;
    locStatus.textContent = "";
    renderOrders();

    hideModal();
    formSuccess.textContent =
        "Order #" + nextId + " placed. We will deliver it to you soon.";
});

closeModal.addEventListener("click", hideModal);

modal.addEventListener("click", e => {
    if (e.target === modal) hideModal();
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape") hideModal();
});

// If the picture is missing, show a helpful message instead of a broken icon
esewaImg.addEventListener("error", () => {
    esewaImg.style.display = "none";
    document.querySelector(".modal-note").textContent =
        "eSewa image not found. Save your eSewa QR as esewa.png next to index.html.";
});

displayPizzas();
renderOrders();
