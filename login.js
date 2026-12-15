const API_BASE = "https://hn-payment-backend-1.onrender.com";

const message = document.getElementById("message");

console.log("HN GROCERY LOGIN JS LOADED");

function showMessage(text, color = "#198754") {
    message.style.color = color;
    message.textContent = text;
}

// Phone.Email Callback
window.phoneEmailListener = async function(userObj) {

    console.log("PHONE EMAIL CALLBACK STARTED");

    try {

        showMessage("Verifying your mobile number...");

        if (!userObj || !userObj.user_json_url) {
            throw new Error(
                "Phone verification details not received."
            );
        }

        // Send verification request to backend
        const response = await fetch(
            `${API_BASE}/phone-email-login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    user_json_url: userObj.user_json_url
                })
            }
        );

        let data;

        try {
            data = await response.json();
        } catch (error) {
            throw new Error("Invalid server response.");
        }

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "Mobile verification failed."
            );
        }

        if (!data.mobile) {
            throw new Error("Mobile number not received.");
        }

        // Save verified customer
        const customer = {
            name: "Customer",
            mobile: data.mobile,
            verified: true
        };

        localStorage.setItem(
            "hnCustomer",
            JSON.stringify(customer)
        );

        showMessage(
            "Login successful! Opening your account..."
        );

        // Open account page
        setTimeout(function() {

            window.location.replace("account.html");

        }, 1000);

    } catch (error) {

        console.error("HN LOGIN ERROR:", error);

        if (error instanceof TypeError) {

            showMessage(
                "Server connection failed. Please try again.",
                "#d9534f"
            );

        } else {

            showMessage(
                error.message || "Login failed.",
                "#d9534f"
            );

        }
    }
};
