const API_BASE = "https://hn-payment-backend-1.onrender.com";

const message = document.getElementById("message");

// Phone.Email successful verification callback
window.phoneEmailListener = async function(userObj) {

    try {

        message.style.color = "#198754";
        message.textContent = "Verifying your mobile number...";

        const userJsonUrl = userObj.user_json_url;

        if (!userJsonUrl) {
            throw new Error("Verification details not received.");
        }

        const response = await fetch(
            `${API_BASE}/phone-email-login`,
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

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Login failed.");
        }

        const customer = {
            mobile: data.mobile,
            verified: true
        };

        localStorage.setItem(
            "hnCustomer",
            JSON.stringify(customer)
        );

        message.textContent = "Login successful!";

        setTimeout(() => {
            window.location.href = "customer-dashboard.html";
        }, 1000);

    } catch (error) {

        message.style.color = "#d9534f";
        message.textContent = error.message;

    }

};
