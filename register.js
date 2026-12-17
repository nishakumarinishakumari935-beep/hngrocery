const API_BASE = "https://hn-payment-backend-1.onrender.com";

const form = document.getElementById("registerForm");
const message = document.getElementById("message");
const phoneButton = document.getElementById("registerPhoneButton");

let customerDetails = null;
let isRegistering = false;

function showMessage(text, color = "#d9534f") {
message.textContent = text;
message.style.color = color;
}

// Validate details before Phone.Email button is activated
phoneButton.addEventListener("click", function(e) {

if (!form.checkValidity()) {
    e.preventDefault();
    e.stopImmediatePropagation();

    form.reportValidity();
    return;
}

customerDetails = {
    name: document.getElementById("name").value.trim(),
    mobile: document.getElementById("mobile").value.trim(),
    email: document.getElementById("email").value.trim(),
    address: document.getElementById("address").value.trim()
};

}, true);

// Phone.Email verification callback
window.phoneEmailListener = async function(userObj) {

if (isRegistering) return;

isRegistering = true;

try {

    if (!customerDetails) {
        throw new Error("Please fill your registration details first.");
    }

    const userJsonUrl = userObj && userObj.user_json_url;

    if (!userJsonUrl) {
        throw new Error("Phone.Email verification details not received.");
    }

    showMessage("Verifying your mobile number...", "#198754");

    const response = await fetch(API_BASE + "/phone-email-login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            user_json_url: userJsonUrl
        })

    });

    const data = await response.json();

    if (!response.ok || !data.success || !data.verified) {
        throw new Error(data.message || "Mobile verification failed.");
    }

    if (data.mobile !== customerDetails.mobile) {
        throw new Error("Verified mobile number does not match.");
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

    localStorage.setItem("hnCustomer", JSON.stringify(customer));

    showMessage("Account created successfully!", "#198754");

    setTimeout(function() {
        window.location.replace("account.html");
    }, 1000);

} catch (error) {

    console.error("Registration error:", error);

    showMessage(error.message);

    isRegistering = false;

}

};
