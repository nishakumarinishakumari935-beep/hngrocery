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

    const token = localStorage.getItem("hnCustomerToken");

    if (
        !customer ||
        customer.verified !== true ||
        !/^[6-9]\d{9}$/.test(customer.mobile || "") ||
        !token
    ) {
        window.location.replace("login.html");
        return;
    }

    ordersList.innerHTML = `
        <div class="empty">
            <h2>⏳ Loading Orders...</h2>
            <p>Please wait.</p>
        </div>
    `;

    try {
        const response = await fetch(API_URL + "/my-orders", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const result = await response.json();

        if (response.status === 401) {
            localStorage.removeItem("hnCustomerToken");
            window.location.replace("login.html");
            return;
        }

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to load orders."
            );
        }

        const databaseOrders = result.orders || [];

        // LOCAL ORDERS ALSO DISPLAY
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
                    !databaseOrders.some(
                        x => x.orderId === order.orderId
                    ) &&
                    !localOrders.some(
                        x => x.orderId === order.orderId
                    )
                ) {
                    localOrders.push(order);
                }
            });

        } catch (error) {
            console.error("Local order error:", error);
        }

        const allOrders = [...databaseOrders, ...localOrders];

        allOrders.sort((a, b) =>
            new Date(b.createdAt || b.orderDate || 0) -
            new Date(a.createdAt || a.orderDate || 0)
        );

        ordersList.innerHTML = "";

        if (allOrders.length === 0) {
            ordersList.innerHTML = `
                <div class="empty">
                    <h2>📦 No Orders Found</h2>
                    <p>Your order history will appear here.</p>
                </div>
            `;
            return;
        }

        allOrders.forEach(order => {
            const card = document.createElement("div");
            card.className = "order-card";

            const heading = document.createElement("h3");
            heading.textContent =
                "📦 " + (order.productName || "Customer Order");

            card.appendChild(heading);

            const details = [
                ["Order ID", order.orderId],
                ["Customer", order.customerName],
                ["Mobile", order.mobile],
                ["Product", order.productName],
                ["Quantity", (order.quantity || 0) + " Packets"],
                ["Price", "₹" + (order.price || 0)],
                ["Total", "₹" + (order.totalAmount || 0)],
                ["Payment Method", order.paymentMethod],
                ["Payment Status", order.paymentStatus],
                ["Order Status", order.orderStatus],
                ["Order Date", order.orderDate],
                ["Expected Delivery", order.deliveryDate],
                ["Email Notification", order.emailNotificationStatus]
            ];

            details.forEach(([label, value]) => {
                const p = document.createElement("p");
                p.textContent =
                    label + ": " + (value || "Not available");

                card.appendChild(p);
            });

            ordersList.appendChild(card);
        });

    } catch (error) {
        console.error("My Orders Error:", error);

        ordersList.innerHTML = `
            <div class="empty">
                <h2>⚠️ Unable to Load Orders</h2>
                <p>${error.message}</p>
                <button onclick="location.reload()">Try Again</button>
            </div>
        `;
    }
}
