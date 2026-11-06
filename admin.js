const orderCards = document.getElementById("orderCards");
const tabs = document.querySelectorAll(".tabs button");

let currentFilter = "All";

/* ---------- storage ---------- */

function loadOrders() {
    try {
        return JSON.parse(localStorage.getItem("pizzaOrders") || "[]");
    } catch (err) {
        return [];
    }
}

function saveOrders(orders) {
    try {
        localStorage.setItem("pizzaOrders", JSON.stringify(orders));
    } catch (err) {
        alert("Could not save changes in this browser.");
    }
}

// customer text goes into the page, so make it safe first
function esc(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
}

function formatTime(iso) {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

/* ---------- actions ---------- */

function setStatus(id, status) {
    const orders = loadOrders();
    const order = orders.find(o => o.id === id);

    if (!order) return;

    order.status = status;
    order.deliveredAt = status === "Delivered" ? new Date().toISOString() : "";

    saveOrders(orders);
    render();
}

function deleteOrder(id) {
    if (!confirm("Delete order #" + id + "? This cannot be undone.")) return;

    saveOrders(loadOrders().filter(o => o.id !== id));
    render();
}

/* ---------- render ---------- */

function render() {

    const orders = loadOrders();

    // stats
    const pending = orders.filter(o => o.status === "Pending");
    const delivered = orders.filter(o => o.status === "Delivered");
    const sales = delivered.reduce((sum, o) => sum + o.total, 0);

    document.getElementById("statTotal").textContent = orders.length;
    document.getElementById("statPending").textContent = pending.length;
    document.getElementById("statDelivered").textContent = delivered.length;
    document.getElementById("statSales").textContent = "Rs. " + sales;

    // filter, newest first
    const shown = orders
        .filter(o => currentFilter === "All" || o.status === currentFilter)
        .sort((a, b) => b.id - a.id);

    if (shown.length === 0) {
        orderCards.innerHTML = '<p class="empty">No orders here yet.</p>';
        return;
    }

    orderCards.innerHTML = shown.map(order => {

        const isDelivered = order.status === "Delivered";

        const itemRows = order.items.map(item => `
            <div>
                <span>${esc(item.name)} × ${item.qty}</span>
                <span>Rs. ${item.price * item.qty}</span>
            </div>
        `).join("");

        const mapLink = order.locationLink
            ? `<p><a href="${esc(order.locationLink)}" target="_blank" rel="noopener">📍 Open customer location on map</a>${order.locationAccuracy != null ? " (accurate to about " + order.locationAccuracy + " m)" : ""}</p>`
            : "";

        const deliveredNote = isDelivered && order.deliveredAt
            ? `<p>Delivered: ${formatTime(order.deliveredAt)}</p>`
            : "";

        const mainButton = isDelivered
            ? `<button class="undo-btn" onclick="setStatus(${order.id}, 'Pending')">Mark as pending</button>`
            : `<button class="deliver-btn" onclick="setStatus(${order.id}, 'Delivered')">Mark as delivered</button>`;

        return `
            <div class="order-card">

                <div class="order-head">
                    <h3>Order #${order.id}</h3>
                    <span class="badge ${isDelivered ? "delivered" : "pending"}">${esc(order.status)}</span>
                </div>

                <p class="order-time">${formatTime(order.placedAt)}</p>

                <div class="order-info">
                    <p><strong>Customer:</strong> ${esc(order.customer)}</p>
                    <p><strong>Address:</strong> ${esc(order.address)}</p>
                    ${mapLink}
                    ${deliveredNote}
                </div>

                <div class="items">${itemRows}</div>

                <div class="order-foot">
                    <span class="order-total">Total: Rs. ${order.total}</span>
                    <div class="actions">
                        ${mainButton}
                        <button class="delete-btn" onclick="deleteOrder(${order.id})">Delete</button>
                    </div>
                </div>

            </div>
        `;
    }).join("");
}

/* ---------- events ---------- */

tabs.forEach(btn => {
    btn.addEventListener("click", () => {
        tabs.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        render();
    });
});

// new orders from the menu page (another tab) appear automatically
window.addEventListener("storage", e => {
    if (e.key === "pizzaOrders") render();
});

render();
