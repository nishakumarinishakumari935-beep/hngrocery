/* HN ENTERPRISES PAYMENT + ORDER HISTORY */

const API_URL = "https://hn-payment-backend-1.onrender.com";
const MINIMUM_QUANTITY = 10;

const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

let order;

try {
    order = JSON.parse(localStorage.getItem("hnOrder"));
} catch {
    order = null;
}

if (!order) {
    alert("Order details not found. Please place your order again.");
    window.location.replace("order.html");
    throw new Error("Order not found.");
}

const quantity = Number(order.quantity);
const price = Number(order.price);
const totalAmount = Number(order.totalAmount);

if (
    !Number.isSafeInteger(quantity) ||
    quantity < MINIMUM_QUANTITY ||
    !Number.isFinite(price) ||
    price <= 0 ||
    totalAmount !== quantity * price
) {
    alert("Invalid order. Minimum quantity is 10 packets.");
    window.location.replace("order.html");
    throw new Error("Invalid order.");
}

// DISPLAY DETAILS
document.getElementById("paymentImage").src =
    order.productImage || "images/G1.jpeg";

document.getElementById("paymentProduct").textContent = order.productName;
document.getElementById("paymentPrice").textContent = price;
document.getElementById("paymentQuantity").textContent = quantity;
document.getElementById("customerName").textContent = order.customerName;
document.getElementById("customerMobile").textContent = order.mobile;
document.getElementById("customerAddress").textContent = order.address;
document.getElementById("paymentTotal").textContent = totalAmount.toFixed(2);

function formatDate(value) {
    const date = new Date(value);

    if (isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

document.getElementById("orderDate").textContent =
    formatDate(order.orderDate);

document.getElementById("deliveryDate").textContent =
    formatDate(order.deliveryDate);

const paymentOptions = document.querySelectorAll('input[name="payment"]');
const paymentMessage = document.getElementById("paymentMessage");
const confirmButton = document.getElementById("confirmPayment");

// CUSTOMER TOKEN
function getCustomerToken() {
    const token = localStorage.getItem("hnCustomerToken");

    if (!token) {
        throw new Error("Please login again before placing your order.");
    }

    return token;
}

// CREATE STABLE ORDER ID
function prepareOrder(data) {
    if (!data.orderId) {
        data.orderId =
            "HN" + Date.now() + cryptoRandomPart();
    }

    return data;
}

function cryptoRandomPart() {
    return Math.random().toString(36).slice(2, 10).toUpperCase();
}

// SAVE ORDER IN DATABASE
async function saveOrderToDatabase(confirmedOrder) {
    const token = getCustomerToken();

    const response = await fetch(API_URL + "/save-order", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify(confirmedOrder)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Order could not be saved."
        );
    }

    return true;
}

// SEND EMAIL
async function sendOrderEmail(confirmedOrder) {
    try {
        const response = await fetch(API_URL + "/send-order-email", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(confirmedOrder)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Email failed.");
        }

        return true;

    } catch (error) {
        console.error("Email notification error:", error);
        return false;
    }
}

// SAVE LOCAL ORDER
function saveLocalOrder(data) {
    localStorage.setItem("hnOrder", JSON.stringify(data));
    localStorage.setItem("hnLastOrder", JSON.stringify(data));
}

// PAYMENT OPTIONS
paymentOptions.forEach(option => {
    option.addEventListener("change", function() {
        if (this.value === "COD") {
            paymentMessage.textContent =
                "Cash on Delivery: Pay when your order arrives.";
            confirmButton.textContent =
                "Confirm Cash on Delivery Order";
        } else if (this.value === "UPI") {
            paymentMessage.textContent =
                "Pay securely using UPI through Razorpay.";
            confirmButton.textContent = "Continue to UPI Payment";
        } else if (this.value === "CARD") {
            paymentMessage.textContent =
                "Pay securely using Debit or Credit Card through Razorpay.";
            confirmButton.textContent = "Continue to Card Payment";
        }
    });
});

// COD ORDER
async function confirmCOD() {
    confirmButton.disabled = true;
    confirmButton.textContent = "Confirming Your Order...";

    try {
        const confirmedOrder = prepareOrder({
            ...order,
            paymentMethod: "Cash on Delivery",
            paymentStatus: "Pay on Delivery",
            orderStatus: "Confirmed",
            emailNotificationStatus: "Pending"
        });

        saveLocalOrder(confirmedOrder);

        paymentMessage.textContent = "Saving your order...";

        // DATABASE SAVE
        await saveOrderToDatabase(confirmedOrder);

        // EMAIL
        paymentMessage.textContent = "Sending order notification...";

        const emailSent = await sendOrderEmail(confirmedOrder);

        confirmedOrder.emailNotificationStatus =
            emailSent ? "Sent" : "Failed";

        saveLocalOrder(confirmedOrder);

        alert(
            emailSent
                ? "Your order has been confirmed successfully!"
                : "Your order is confirmed, but email notification could not be sent."
        );

        window.location.href = "success.html";

    } catch (error) {
        console.error("COD error:", error);

        alert("Order could not be confirmed: " + error.message);

        confirmButton.disabled = false;
        confirmButton.textContent = "Confirm Cash on Delivery Order";
    }
}

// ONLINE PAYMENT
async function startRazorpayPayment(selectedPayment) {
    try {
        confirmButton.disabled = true;
        confirmButton.textContent = "Connecting to Payment Gateway...";

        const response = await fetch(API_URL + "/create-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                amount: Math.round(totalAmount * 100),
                quantity
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Unable to create payment.");
        }

        const options = {
            key: result.keyId,
            amount: result.amount,
            currency: result.currency,
            name: "HN ENTERPRISES",
            description: "HN Grocery Order Payment",
            order_id: result.orderId,

            prefill: {
                name: order.customerName,
                contact: order.mobile
            },

            notes: {
                product: order.productName,
                quantity: String(quantity)
            },

            theme: {
                color: "#8B4513"
            },

            handler: async function(paymentResponse) {
                try {
                    paymentMessage.textContent = "Verifying payment...";

                    const verifyResponse = await fetch(
                        API_URL + "/verify-payment",
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                razorpay_order_id:
                                    paymentResponse.razorpay_order_id,
                                razorpay_payment_id:
                                    paymentResponse.razorpay_payment_id,
                                razorpay_signature:
                                    paymentResponse.razorpay_signature
                            })
                        }
                    );

                    const verifyResult = await verifyResponse.json();

                    if (!verifyResponse.ok || !verifyResult.success) {
                        throw new Error("Payment verification failed.");
                    }

                    const paidOrder = prepareOrder({
                        ...order,
                        paymentMethod:
                            selectedPayment === "UPI"
                                ? "UPI"
                                : "Card / Online",
                        paymentStatus: "Paid",
                        orderStatus: "Payment Successful",
                        razorpayOrderId:
                            paymentResponse.razorpay_order_id,
                        razorpayPaymentId:
                            paymentResponse.razorpay_payment_id,
                        emailNotificationStatus: "Pending"
                    });

                    saveLocalOrder(paidOrder);

                    // DATABASE SAVE
                    paymentMessage.textContent =
                        "Payment successful. Saving your order...";

                    try {
                        await saveOrderToDatabase(paidOrder);
                    } catch (dbError) {
                        console.error("Database save error:", dbError);
                        alert(
                            "Payment successful, but order history could not be saved. Please contact HN GROCERY."
                        );
                    }

                    // EMAIL
                    const emailSent = await sendOrderEmail(paidOrder);

                    paidOrder.emailNotificationStatus =
                        emailSent ? "Sent" : "Failed";

                    saveLocalOrder(paidOrder);

                    alert("Payment successful! Thank you.");

                    window.location.href = "success.html";

                } catch (error) {
                    console.error("Payment verification error:", error);

                    alert(
                        "Payment verification error: " + error.message
                    );

                    confirmButton.disabled = false;
                    confirmButton.textContent = "Try Again";
                }
            },

            modal: {
                ondismiss: function() {
                    confirmButton.disabled = false;
                    confirmButton.textContent = "Continue to Payment";
                    paymentMessage.textContent =
                        "Payment was not completed. You can try again.";
                }
            }
        };

        const checkout = new Razorpay(options);

        checkout.on("payment.failed", function(response) {
            alert(
                "Payment failed: " +
                (response.error.description || "Please try again.")
            );

            confirmButton.disabled = false;
            confirmButton.textContent = "Try Payment Again";
        });

        checkout.open();

    } catch (error) {
        alert("Payment Error: " + error.message);

        confirmButton.disabled = false;
        confirmButton.textContent = "Continue to Payment";
    }
}

// CONFIRM BUTTON
confirmButton.addEventListener("click", function() {
    const selectedOption = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!selectedOption) {
        alert("Please select a payment method.");
        return;
    }

    if (selectedOption.value === "COD") {
        confirmCOD();
    } else if (
        selectedOption.value === "UPI" ||
        selectedOption.value === "CARD"
    ) {
        if (typeof Razorpay === "undefined") {
            alert("Razorpay Checkout is not loaded. Please refresh.");
            return;
        }

        startRazorpayPayment(selectedOption.value);
    }
});
