const API_BASE = "https://hn-payment-backend-1.onrender.com";

const message = document.getElementById("message");

window.phoneEmailListener = async function(userObj) {

    try {
        message.style.color = "#198754";
        message.textContent = "Verifying your mobile number...";

        console.log("Phone.Email callback received:", userObj);

        const userJsonUrl = userObj && userObj.user_json_url;

        if (!userJsonUrl) {
            throw new Error("Verification details not received. Please try again.");
        }

        const response = await fetch(`${API_BASE}/phone-email-login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                user_json_url: userJsonUrl
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed.");
        }

        const customer = {
            mobile: data.mobile,
            verified: true
        };

        localStorage.setItem("hnCustomer", JSON.stringify(customer));

        message.style.color = "#198754";
        message.textContent = "Login successful!";

        setTimeout(function() {

            const pendingOrder = sessionStorage.getItem("hnPendingOrder");

            if (pendingOrder) {
                window.location.replace("order.html");
            } else {
                window.location.replace("account.html");
            }

        }, 1000);

    } catch (error) {

        console.error("Login error:", error);

        message.style.color = "#d9534f";
        message.textContent = error.message || "Something went wrong. Please try again.";
    }
};
