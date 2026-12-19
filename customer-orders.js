const API_URL = "https://hn-payment-backend-1.onrender.com";

document.addEventListener("DOMContentLoaded", loadOrders);

async function loadOrders() {

    const ordersList = document.getElementById("ordersList");

    let customer;

    try {
        customer = JSON.parse(
            localStorage.getItem("hnCustomer") || "null"
        );
    } catch {
        customer = null;
    }

    if (
        !customer ||
        customer.verified !== true ||
        !/^[6-9]\d{9}$/.test(customer.mobile || "")
    ) {
        window.location.replace("login.html");
        return;
    }

    // Purane browser me locally saved order dikhane ki koshish.
    let localOrders = [];

    try {
        const lastOrder = JSON.parse(
            localStorage.getItem("hnLastOrder") || "null"
        );

        const currentOrder = JSON.parse(
            localStorage.getItem("hnOrder") || "null"
        );

        [lastOrder, currentOrder].forEach(order => {
            if (
                order &&
                order.mobile === customer.mobile &&
                !localOrders.some(x => x.orderId === order.orderId)
            ) {
                localOrders.push(order);
            }
        });

    } catch (error) {
        console.error(error);
    }

    // Database se history tabhi milegi jab backend par
    // authenticated My Orders API bani ho.
    ordersList.innerHTML = "";

    if (localOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty">
                <h2>📦 No Orders Found</h2>
                <p>Your order history will appear here.</p>
            </div>
        `;
        return;
    }

    localOrders.sort((a, b) =>
        new Date(b.orderDate || 0) - new Date(a.orderDate || 0)
    );

    localOrders.forEach(order => {

        const card = document.createElement("div");
        card.className = "order-card";

        const details = [
            ["Product", order.productName],
            ["Quantity", (order.quantity || 0) + " Packets"],
            ["Price", "₹" + (order.price || 0)],
            ["Total", "₹" + (order.totalAmount || 0)],
            ["Payment", order.paymentMethod || "Not available"],
            ["Payment Status", order.paymentStatus || "Pending"],
            ["Order Status", order.orderStatus || "Confirmed"],
            ["Order Date", order.orderDate || "Not available"],
            ["Expected Delivery", order.deliveryDate || "Not available"]
        ];

        const heading = document.createElement("h3");
        heading.textContent = "📦 " + (order.productName || "Customer Order");
        card.appendChild(heading);

        details.forEach(([label, value]) => {
            const p = document.createElement("p");
            p.textContent = label + ": " + (value ?? "Not available");
            card.appendChild(p);
        });

        ordersList.appendChild(card);
    });
}
