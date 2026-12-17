/* HN ENTERPRISES RAZORPAY + GMAIL ORDER NOTIFICATION */

const API_URL = "https://hn-payment-backend-1.onrender.com";

const MINIMUM_QUANTITY = 10;


/* CURRENT YEAR */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* GET ORDER DETAILS */

let order;

try {
    order = JSON.parse(localStorage.getItem("hnOrder"));
} catch (error) {
    order = null;
}


/* CHECK ORDER */

if (!order) {

    alert("Order details not found. Please place your order again.");

    window.location.replace("order.html");

} else {


    /* VALIDATE ORDER */

    const quantity = Number(order.quantity);
    const price = Number(order.price);
    const totalAmount = Number(order.totalAmount);

    if (
        !Number.isSafeInteger(quantity) ||
        quantity < MINIMUM_QUANTITY ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isFinite(totalAmount) ||
        totalAmount !== quantity * price
    ) {

        alert("Invalid order. Minimum quantity is 10 packets.");

        window.location.replace("order.html");

        throw new Error("Invalid order details.");

    }


    /* DISPLAY ORDER DETAILS */

    document.getElementById("paymentImage").src =
        order.productImage || "images/G1.jpeg";

    document.getElementById("paymentProduct").textContent =
        order.productName;

    document.getElementById("paymentPrice").textContent =
        price;

    document.getElementById("paymentQuantity").textContent =
        quantity;

    document.getElementById("customerName").textContent =
        order.customerName;

    document.getElementById("customerMobile").textContent =
        order.mobile;

    document.getElementById("customerAddress").textContent =
        order.address;

    document.getElementById("paymentTotal").textContent =
        totalAmount.toFixed(2);


    /* FORMAT DATES */

    function formatDate(dateValue) {

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return "Not available";
        }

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


    /* PAYMENT ELEMENTS */

    const paymentOptions =
        document.querySelectorAll('input[name="payment"]');

    const paymentMessage =
        document.getElementById("paymentMessage");

    const confirmButton =
        document.getElementById("confirmPayment");


    /* GMAIL ORDER NOTIFICATION */

    async function sendOrderEmail(confirmedOrder) {

        try {

            const response = await fetch(
                API_URL + "/send-order-email",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(confirmedOrder)

                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Email could not be sent."
                );

            }

            console.log("HN Grocery order email sent successfully.");

            return true;

        } catch (error) {

            console.error("Gmail notification error:", error);

            return false;

        }

    }


    /* UPDATE PAYMENT MESSAGE */

    paymentOptions.forEach(function(option) {

        option.addEventListener("change", function() {

            if (this.value === "COD") {

                paymentMessage.textContent =
                    "Cash on Delivery: Pay when your order arrives.";

                confirmButton.textContent =
                    "Confirm Cash on Delivery Order";

            }

            else if (this.value === "UPI") {

                paymentMessage.textContent =
                    "Pay securely using UPI through Razorpay.";

                confirmButton.textContent =
                    "Continue to UPI Payment";

            }

            else if (this.value === "CARD") {

                paymentMessage.textContent =
                    "Pay securely using Debit or Credit Card through Razorpay.";

                confirmButton.textContent =
                    "Continue to Card Payment";

            }

        });

    });


    /* COD ORDER */

    async function confirmCOD() {

        try {

            confirmButton.disabled = true;

            confirmButton.textContent =
                "Confirming Your Order...";


            const confirmedOrder = {

                ...order,

                paymentMethod: "Cash on Delivery",

                paymentStatus: "Pay on Delivery",

                orderStatus: "Confirmed"

            };


            localStorage.setItem(
                "hnOrder",
                JSON.stringify(confirmedOrder)
            );

            localStorage.setItem(
                "hnLastOrder",
                JSON.stringify(confirmedOrder)
            );


            /* SEND EMAIL */

            paymentMessage.textContent =
                "Sending order notification...";

            const emailSent =
                await sendOrderEmail(confirmedOrder);


            if (emailSent) {

                confirmedOrder.emailNotificationStatus = "Sent";

            } else {

                confirmedOrder.emailNotificationStatus = "Failed";

                alert(
                    "Your order is saved, but the email notification could not be sent. Please check Gmail settings."
                );

            }


            localStorage.setItem(
                "hnOrder",
                JSON.stringify(confirmedOrder)
            );

            localStorage.setItem(
                "hnLastOrder",
                JSON.stringify(confirmedOrder)
            );


            window.location.href = "success.html";


        } catch (error) {

            console.error("COD order error:", error);

            alert("Order error: " + error.message);

            confirmButton.disabled = false;

            confirmButton.textContent =
                "Confirm Cash on Delivery Order";

        }

    }


    /* RAZORPAY ONLINE PAYMENT */

    async function startRazorpayPayment(selectedPayment) {

        try {

            confirmButton.disabled = true;

            confirmButton.textContent =
                "Connecting to Payment Gateway...";


            const amountInPaise =
                Math.round(totalAmount * 100);


            /* CREATE RAZORPAY ORDER */

            const response = await fetch(
                API_URL + "/create-order",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        amount: amountInPaise,
                        quantity: quantity
                    })

                }
            );


            const result = await response.json();

            if (!response.ok || !result.success) {

                throw new Error(
                    result.message || "Unable to create payment order."
                );

            }


            /* RAZORPAY CHECKOUT */

            const options = {

                key: result.keyId,

                amount: result.amount,

                currency: result.currency,

                name: "HN ENTERPRISES",

                description: "Order Payment",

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


                /* PAYMENT SUCCESS */

                handler: async function(paymentResponse) {

                    try {

                        paymentMessage.textContent =
                            "Verifying your payment...";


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


                        const verifyResult =
                            await verifyResponse.json();


                        if (
                            !verifyResponse.ok ||
                            !verifyResult.success
                        ) {

                            throw new Error(
                                "Payment verification failed."
                            );

                        }


                        /* SAVE PAID ORDER */

                        const paidOrder = {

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
                                paymentResponse.razorpay_payment_id

                        };


                        localStorage.setItem(
                            "hnOrder",
                            JSON.stringify(paidOrder)
                        );

                        localStorage.setItem(
                            "hnLastOrder",
                            JSON.stringify(paidOrder)
                        );


                        /* SEND GMAIL NOTIFICATION */

                        paymentMessage.textContent =
                            "Payment successful. Sending order email...";

                        const emailSent =
                            await sendOrderEmail(paidOrder);


                        if (emailSent) {

                            paidOrder.emailNotificationStatus = "Sent";

                        } else {

                            paidOrder.emailNotificationStatus = "Failed";

                            alert(
                                "Payment successful, but order email could not be sent. Please check Gmail settings."
                            );

                        }


                        localStorage.setItem(
                            "hnOrder",
                            JSON.stringify(paidOrder)
                        );

                        localStorage.setItem(
                            "hnLastOrder",
                            JSON.stringify(paidOrder)
                        );


                        alert("Payment successful! Thank you.");

                        window.location.href = "success.html";


                    } catch (error) {

                        alert(
                            "Payment verification error: " +
                            error.message
                        );

                        confirmButton.disabled = false;

                        confirmButton.textContent =
                            "Try Again";

                    }

                },


                modal: {

                    ondismiss: function() {

                        confirmButton.disabled = false;

                        confirmButton.textContent =
                            "Continue to Payment";

                        paymentMessage.textContent =
                            "Payment was not completed. You can try again.";

                    }

                }

            };


            /* OPEN RAZORPAY */

            const razorpayCheckout =
                new Razorpay(options);


            razorpayCheckout.on(
                "payment.failed",
                function(response) {

                    alert(
                        "Payment failed: " +
                        response.error.description
                    );

                    confirmButton.disabled = false;

                    confirmButton.textContent =
                        "Try Payment Again";

                }
            );


            razorpayCheckout.open();


        } catch (error) {

            alert("Payment Error: " + error.message);

            confirmButton.disabled = false;

            confirmButton.textContent =
                "Continue to Payment";

        }

    }


    /* CONFIRM BUTTON */

    confirmButton.addEventListener("click", function() {

        const selectedOption =
            document.querySelector(
                'input[name="payment"]:checked'
            );


        if (!selectedOption) {

            alert("Please select a payment method.");

            return;

        }


        const selectedPayment = selectedOption.value;


        if (selectedPayment === "COD") {

            confirmCOD();

        }

        else if (
            selectedPayment === "UPI" ||
            selectedPayment === "CARD"
        ) {

            if (typeof Razorpay === "undefined") {

                alert(
                    "Razorpay Checkout is not loaded. Please refresh the page."
                );

                return;

            }

            startRazorpayPayment(selectedPayment);

        }

    });

                }
