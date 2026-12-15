const customerData = localStorage.getItem("hnCustomer");

if (!customerData) {
    alert("Please login to access your account.");
    window.location.href = "login.html";
} else {
    try {
        const customer = JSON.parse(customerData);

        if (!customer.verified || !customer.mobile) {
            throw new Error("Invalid customer login.");
        }

        document.getElementById("customerName").textContent =
            customer.name || "Customer";

        document.getElementById("customerMobile").textContent =
            customer.mobile;

    } catch (error) {
        localStorage.removeItem("hnCustomer");
        window.location.href = "login.html";
    }
}

document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("hnCustomer");

    alert("You have logged out successfully.");

    window.location.href = "login.html";
});
