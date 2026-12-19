const API_BASE = "https://hn-payment-backend-1.onrender.com";

const message = document.getElementById("message");

let isLoggingIn = false;

function showMessage(text, color = "#d9534f") {
    message.textContent = text;
    message.style.color = color;
}

window.phoneEmailListener = async function(userObj) {
    if (isLoggingIn) return;

    isLoggingIn = true;

    try {
        showMessage("Verifying your mobile number...", "#198754");

        const userJsonUrl = userObj && userObj.user_json_url;

        if (!userJsonUrl) {
            throw new Error("Verification details not received.");
        }

        const response = await fetch(
            API_BASE + "/phone-email-login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_json_url: userJsonUrl
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.verified) {
            throw new Error(
                data.message || "Login verification failed."
            );
        }

        if (!data.mobile || !data.sessionToken) {
            throw new Error("Secure login details not received.");
        }

        const oldCustomer = JSON.parse(
            localStorage.getItem("hnCustomer") || "{}"
        );

        if (
            oldCustomer.registered &&
            oldCustomer.mobile !== data.mobile
        ) {
            throw new Error(
                "Please login using your registered mobile number."
            );
        }

        if (!oldCustomer.registered) {
            throw new Error(
                "Please create your customer account first."
            );
        }

        const customer = {
            ...oldCustomer,
            mobile: data.mobile,
            verified: true,
            loginTime: new Date().toISOString()
        };

        localStorage.setItem(
            "hnCustomer",
            JSON.stringify(customer)
        );

        // SECURE SESSION TOKEN
        localStorage.setItem(
            "hnCustomerToken",
            data.sessionToken
        );

        showMessage("Login successful!", "#198754");

        setTimeout(function() {
            const pendingOrder =
                sessionStorage.getItem("hnPendingOrder");

            if (pendingOrder) {
                window.location.replace("order.html");
            } else {
                window.location.replace("account.html");
            }
        }, 1000);

    } catch (error) {
        console.error("Login error:", error);
        showMessage(error.message);
        isLoggingIn = false;
    }
};
