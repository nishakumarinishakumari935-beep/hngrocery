const API_BASE = "https://hn-payment-backend-1.onrender.com";

let isLoggingIn = false;

const message = document.getElementById("message");

function showMessage(text, color = "#d9534f") {
    if (message) {
        message.style.color = color;
        message.textContent = text;
    }
}

window.phoneEmailListener = async function(userObj) {

    if (isLoggingIn) return;

    isLoggingIn = true;

    try {
        showMessage("Verifying your mobile number...", "#198754");

        console.log("Phone.Email callback received:", userObj);
        console.log("Backend URL:", API_BASE);

        const userJsonUrl = userObj && userObj.user_json_url;

        if (!userJsonUrl) {
            throw new Error(
                "Verification details not received. Please try again."
            );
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

        console.log("Backend response:", data);

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Mobile verification failed."
            );
        }

        if (!data.mobile) {
            throw new Error("Mobile number was not received.");
        }


        const oldCustomer = JSON.parse(
    localStorage.getItem("hnCustomer") || "{}"
);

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

        showMessage(
            error.message || "Something went wrong. Please try again."
        );

        isLoggingIn = false;
    }
};
