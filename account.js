document.addEventListener("DOMContentLoaded", function () {

    const customerData = localStorage.getItem("hnCustomer");

    const customerName = document.getElementById("customerName");
    const customerMobile = document.getElementById("customerMobile");
    const logoutBtn = document.getElementById("logoutBtn");

    if (!customerData) {
        alert("Please login to access your account.");
        window.location.replace("login.html");
        return;
    }

    let customer;

    try {
        customer = JSON.parse(customerData);
    } catch (error) {
        localStorage.removeItem("hnCustomer");
        window.location.replace("login.html");
        return;
    }

    if (!customer.verified || !customer.mobile) {
        localStorage.removeItem("hnCustomer");
        window.location.replace("login.html");
        return;
    }

    customerName.textContent = customer.name || "Customer";

    customerMobile.textContent = customer.mobile;

    logoutBtn.addEventListener("click", function () {

        localStorage.removeItem("hnCustomer");

        alert("You have logged out successfully.");

        window.location.replace("login.html");

    });

});
