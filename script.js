// SUPPLY CHAIN MANAGEMENT SYSTEM

// Load saved data
function loadData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

let suppliers = loadData("sc_suppliers");
let products = loadData("sc_products");
let purchases = loadData("sc_purchases");
let orders = loadData("sc_orders");
let shipments = loadData("sc_shipments");

function saveData() {
    localStorage.setItem("sc_suppliers", JSON.stringify(suppliers));
    localStorage.setItem("sc_products", JSON.stringify(products));
    localStorage.setItem("sc_purchases", JSON.stringify(purchases));
    localStorage.setItem("sc_orders", JSON.stringify(orders));
    localStorage.setItem("sc_shipments", JSON.stringify(shipments));
}

// Safe text display
function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Navigation
function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.hidden = true;
    });

    document.getElementById(page).hidden = false;

    document.querySelectorAll(".sidebar nav a").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const titles = {
        dashboard: "Dashboard",
        suppliers: "Supplier Management",
        procurement: "Procurement",
        inventory: "Inventory Management",
        orders: "Order Management",
        logistics: "Logistics & Shipping",
        analytics: "Analytics & Reports",
        login: "Login / Register"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    updateDashboard();
}

document.querySelectorAll(".sidebar nav a").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

// Common table
function makeTable(headers, rows) {
    if (rows.length === 0) {
        return '<div class="empty">No records found.</div>';
    }

    return `
        <div class="table-wrap">
        <table>
            <thead>
                <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
            </thead>
            <tbody>${rows.join("")}</tbody>
        </table>
        </div>`;
}

function actionButtons(type, index, statusButton = false) {
    return `
        <button class="edit-btn" onclick="editRecord('${type}',${index})">Edit</button>
        ${statusButton ?
        `<button class="status-btn" onclick="changeStatus('${type}',${index})">Status</button>` : ""}
        <button class="delete-btn" onclick="deleteRecord('${type}',${index})">Delete</button>
    `;
}

// SUPPLIER MANAGEMENT

document.getElementById("supplierForm").addEventListener("submit", function(e) {
    e.preventDefault();

    suppliers.push({
        id: Date.now(),
        name: document.getElementById("supplierName").value.trim(),
        email: document.getElementById("supplierEmail").value.trim(),
        phone: document.getElementById("supplierPhone").value.trim(),
        company: document.getElementById("supplierCompany").value.trim()
    });

    this.reset();
    saveData();
    displaySuppliers();
    updateDashboard();

    alert("Supplier added successfully!");
});

function displaySuppliers(search = "") {
    const filtered = suppliers
        .map((item, index) => ({item, index}))
        .filter(x => Object.values(x.item).some(value =>
            String(value).toLowerCase().includes(search.toLowerCase())
        ));

    const rows = filtered.map(({item, index}) => `
        <tr>
            <td>${safe(item.name)}</td>
            <td>${safe(item.company)}</td>
            <td>${safe(item.email)}</td>
            <td>${safe(item.phone)}</td>
            <td>${actionButtons("supplier", index)}</td>
        </tr>
    `);

    document.getElementById("supplierTable").innerHTML =
        makeTable(["Name", "Company", "Email", "Phone", "Actions"], rows);
}

// PROCUREMENT

document.getElementById("purchaseForm").addEventListener("submit", function(e) {
    e.preventDefault();

    purchases.push({
        id: "PO-" + Date.now().toString().slice(-7),
        item: document.getElementById("purchaseItem").value.trim(),
        supplier: document.getElementById("purchaseSupplier").value.trim(),
        quantity: Number(document.getElementById("purchaseQuantity").value),
        amount: Number(document.getElementById("purchaseAmount").value),
        status: "Pending"
    });

    this.reset();
    saveData();
    displayPurchases();
    updateDashboard();

    alert("Purchase order created successfully!");
});

function displayPurchases() {
    const rows = purchases.map((item, index) => `
        <tr>
            <td>${safe(item.id)}</td>
            <td>${safe(item.item)}</td>
            <td>${safe(item.supplier)}</td>
            <td>${item.quantity}</td>
            <td>₹${item.amount.toFixed(2)}</td>
            <td>${safe(item.status)}</td>
            <td>${actionButtons("purchase", index, true)}</td>
        </tr>
    `);

    document.getElementById("purchaseTable").innerHTML =
        makeTable(["PO ID", "Item", "Supplier", "Quantity", "Amount", "Status", "Actions"], rows);
}

// INVENTORY MANAGEMENT

document.getElementById("productForm").addEventListener("submit", function(e) {
    e.preventDefault();

    products.push({
        id: Date.now(),
        name: document.getElementById("productName").value.trim(),
        category: document.getElementById("productCategory").value.trim(),
        quantity: Number(document.getElementById("productQuantity").value),
        price: Number(document.getElementById("productPrice").value)
    });

    this.reset();
    saveData();
    displayProducts();
    updateDashboard();

    alert("Product added successfully!");
});

function displayProducts(search = "") {
    const filtered = products
        .map((item, index) => ({item, index}))
        .filter(x => (x.item.name + " " + x.item.category)
            .toLowerCase().includes(search.toLowerCase()));

    const rows = filtered.map(({item, index}) => `
        <tr>
            <td>${safe(item.name)}</td>
            <td>${safe(item.category)}</td>
            <td>${item.quantity}</td>
            <td>₹${item.price.toFixed(2)}</td>
            <td>${item.quantity <= 5 ?
                '<span style="color:#e34e4e">Low Stock</span>' :
                '<span style="color:#159b66">Available</span>'}</td>
            <td>${actionButtons("product", index)}</td>
        </tr>
    `);

    document.getElementById("productTable").innerHTML =
        makeTable(["Product", "Category", "Stock", "Price", "Status", "Actions"], rows);
}

// ORDER MANAGEMENT

document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    orders.push({
        id: "ORD-" + Date.now().toString().slice(-7),
        customer: document.getElementById("customerName").value.trim(),
        product: document.getElementById("orderProduct").value.trim(),
        quantity: Number(document.getElementById("orderQuantity").value),
        amount: Number(document.getElementById("orderAmount").value),
        status: "Pending"
    });

    this.reset();
    saveData();
    displayOrders();
    updateDashboard();

    alert("Customer order created successfully!");
});

function displayOrders() {
    const rows = orders.map((item, index) => `
        <tr>
            <td>${safe(item.id)}</td>
            <td>${safe(item.customer)}</td>
            <td>${safe(item.product)}</td>
            <td>${item.quantity}</td>
            <td>₹${item.amount.toFixed(2)}</td>
            <td>${safe(item.status)}</td>
            <td>${actionButtons("order", index, true)}</td>
        </tr>
    `);

    document.getElementById("orderTable").innerHTML =
        makeTable(["Order ID", "Customer", "Product", "Quantity", "Amount", "Status", "Actions"], rows);

    displayRecentOrders();
}

function displayRecentOrders() {
    const recent = orders.slice(-5).reverse();

    const rows = recent.map(item => `
        <tr>
            <td>${safe(item.id)}</td>
            <td>${safe(item.customer)}</td>
            <td>${safe(item.product)}</td>
            <td>${safe(item.status)}</td>
        </tr>
    `);

    document.getElementById("recentOrders").innerHTML =
        makeTable(["Order ID", "Customer", "Product", "Status"], rows);
}

// LOGISTICS & SHIPPING

document.getElementById("shipmentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const tracking = document.getElementById("trackingId").value.trim();

    if (shipments.some(s => s.tracking === tracking)) {
        alert("Tracking ID already exists!");
        return;
    }

    shipments.push({
        tracking: tracking,
        order: document.getElementById("shipmentOrder").value.trim(),
        address: document.getElementById("deliveryAddress").value.trim(),
        carrier: document.getElementById("carrierName").value.trim(),
        status: "In Transit"
    });

    this.reset();
    saveData();
    displayShipments();
    updateDashboard();

    alert("Shipment added successfully!");
});

function displayShipments() {
    const rows = shipments.map((item, index) => `
        <tr>
            <td>${safe(item.tracking)}</td>
            <td>${safe(item.order)}</td>
            <td>${safe(item.address)}</td>
            <td>${safe(item.carrier)}</td>
            <td>${safe(item.status)}</td>
            <td>${actionButtons("shipment", index, true)}</td>
        </tr>
    `);

    document.getElementById("shipmentTable").innerHTML =
        makeTable(["Tracking ID", "Order ID", "Address", "Carrier", "Status", "Actions"], rows);
}

// EDIT RECORDS

function editRecord(type, index) {
    const collections = {
        supplier: suppliers,
        product: products,
        purchase: purchases,
        order: orders,
        shipment: shipments
    };

    const item = collections[type][index];

    if (!item) return;

    const fields = {
        supplier: ["name", "company", "email", "phone"],
        product: ["name", "category", "quantity", "price"],
        purchase: ["item", "supplier", "quantity", "amount"],
        order: ["customer", "product", "quantity", "amount"],
        shipment: ["tracking", "order", "address", "carrier"]
    };

    const labels = {
        name: "Supplier Name",
        company: "Company",
        email: "Email",
        phone: "Phone",
        category: "Category",
        quantity: "Quantity",
        price: "Price",
        item: "Item",
        supplier: "Supplier",
        amount: "Amount",
        customer: "Customer",
        product: "Product",
        tracking: "Tracking ID",
        order: "Order ID",
        address: "Address",
        carrier: "Carrier"
    };

    for (const field of fields[type]) {
        const value = prompt("Enter " + labels[field], item[field]);

        if (value === null) return;

        if (!value.trim() || (
            ["quantity", "price", "amount"].includes(field) &&
            (!Number.isFinite(Number(value)) ||
             Number(value) < 0 ||
             (field === "quantity" && !Number.isInteger(Number(value))))
        )) {
            alert("Please enter a valid value.");
            return;
        }

        item[field] = ["quantity", "price", "amount"].includes(field)
            ? Number(value)
            : value.trim();
    }

    saveData();
    displayAll();
    updateDashboard();

    alert("Record updated successfully!");
}

// DELETE RECORDS

function deleteRecord(type, index) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    const collections = {
        supplier: suppliers,
        product: products,
        purchase: purchases,
        order: orders,
        shipment: shipments
    };

    collections[type].splice(index, 1);

    saveData();
    displayAll();
    updateDashboard();

    alert("Record deleted successfully!");
}

// CHANGE STATUS

function changeStatus(type, index) {
    const collections = {
        purchase: purchases,
        order: orders,
        shipment: shipments
    };

    const item = collections[type][index];

    if (!item) return;

    const statuses = {
        purchase: ["Pending", "Approved", "Received"],
        order: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
        shipment: ["In Transit", "Out for Delivery", "Delivered"]
    };

    const options = statuses[type];
    const current = options.indexOf(item.status);
    const next = (current + 1) % options.length;

    item.status = options[next];

    saveData();
    displayAll();
    updateDashboard();

    alert("Status updated to " + item.status);
}

// DASHBOARD AND ANALYTICS

function updateDashboard() {
    document.getElementById("totalSuppliers").textContent = suppliers.length;
    document.getElementById("totalProducts").textContent = products.length;
    document.getElementById("totalOrders").textContent = orders.length;

    document.getElementById("pendingOrders").textContent =
        orders.filter(o => o.status === "Pending").length;

    document.getElementById("inventoryTotal").textContent = products.length;

    document.getElementById("stockTotal").textContent =
        products.reduce((total, p) => total + p.quantity, 0);

    document.getElementById("lowStockTotal").textContent =
        products.filter(p => p.quantity <= 5).length;

    document.getElementById("shipmentTotal").textContent = shipments.length;

    document.getElementById("reportSuppliers").textContent = suppliers.length;
    document.getElementById("reportProducts").textContent = products.length;
    document.getElementById("reportOrders").textContent = orders.length;
    document.getElementById("reportPurchases").textContent = purchases.length;

    const counts = {};

    orders.forEach(order => {
        counts[order.status] = (counts[order.status] || 0) + 1;
    });

    const reportRows = Object.entries(counts).map(([status, count]) => `
        <tr><td>${safe(status)}</td><td>${count}</td></tr>
    `);

    document.getElementById("reportDetails").innerHTML =
        makeTable(["Order Status", "Number of Orders"], reportRows);

    displayRecentOrders();
}

// SEARCH

document.getElementById("supplierSearch").addEventListener("input", function() {
    displaySuppliers(this.value);
});

document.getElementById("productSearch").addEventListener("input", function() {
    displayProducts(this.value);
});

// LOGIN

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("loginMessage");

    if (username === "admin" && password === "1234") {
        message.textContent = "Login successful! Welcome Admin.";
        message.style.color = "#159b66";
    } else {
        message.textContent = "Invalid username or password!";
        message.style.color = "#e34e4e";
    }
});

// DISPLAY ALL DATA

function displayAll() {
    displaySuppliers();
    displayPurchases();
    displayProducts();
    displayOrders();
    displayShipments();
    updateDashboard();
}

// START APPLICATION

document.addEventListener("DOMContentLoaded", function() {
    displayAll();
    showPage("dashboard");
});