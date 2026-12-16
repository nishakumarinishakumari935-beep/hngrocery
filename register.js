const API_BASE = "https://hn-payment-backend-1.onrender.com";

const registerForm = document.getElementById("registerForm");
const registerBtn = document.getElementById("registerBtn");
const message = document.getElementById("message");

let isRegistering = false;

let customerDetails = null;

function showMessage(text, color = "#d9534f") {

    if (message) {
        message.style.color = color;
        message.textContent = text;
    }

}

// ----------------------------------
// REGISTRATION FORM
// ----------------------------------

registerForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("name").value.trim();

    const mobile = document.getElementById("mobile").value.trim();

    const email = document.getElementById("email").value.trim();

    const address = document.getElementById("address").value.trim();

    if (!name || !address) {

        showMessage("Please enter your name and address.");

        return;

    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {

        showMessage("Please enter a valid mobile number.");

        return;

    }

    customerDetails = {
        name,
        mobile,
        email,
        address
    };

    showMessage(
        "Now verify your mobile number using Phone.Email.",
        "#198754"
    );

});

// ----------------------------------
// PHONE.EMAIL OTP VERIFICATION
// ----------------------------------

window.phoneEmailListener = async function(userObj) {

    if (isRegistering) return;

    isRegistering = true;

    try {

        if (!customerDetails) {

            throw new Error(
                "Please fill the registration form first."
            );

        }

        showMessage(
            "Verifying your mobile number...",
            "#198754"
        );

        const userJsonUrl =
            userObj && userObj.user_json_url;

        if (!userJsonUrl) {

            throw new Error(
                "Verification details not received."
            );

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

        if (!response.ok || !data.success || !data.verified) {

            throw new Error(
                data.message || "Mobile verification failed."
            );

        }

        if (data.mobile !== customerDetails.mobile) {

            throw new Error(
                "Verified mobile number does not match registration number."
            );

        }

        const customer = {

            name: customerDetails.name,

            mobile: data.mobile,

            email: customerDetails.email,

            address: customerDetails.address,

            verified: true,

            registered: true,

            loginTime: new Date().toISOString()

        };

        localStorage.setItem(
            "hnCustomer",
            JSON.stringify(customer)
        );

        showMessage(
            "Registration successful! Opening your account...",
            "#198754"
        );

        setTimeout(function() {

            window.location.replace("account.html");

        }, 1000);

    } catch (error) {

        console.error("Registration error:", error);

        showMessage(error.message);

        isRegistering = false;

    }

};
