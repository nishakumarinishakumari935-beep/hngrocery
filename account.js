document.addEventListener("DOMContentLoaded", function() {

    const customerData =
        localStorage.getItem("hnCustomer");

    const customerName =
        document.getElementById("customerName");

    const customerMobile =
        document.getElementById("customerMobile");

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (!customerData) {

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

    if (
        customer.verified !== true ||
        !/^[6-9]\d{9}$/.test(customer.mobile || "")
    ) {

        localStorage.removeItem("hnCustomer");

        window.location.replace("login.html");

        return;

    }

    if (customerName) {

        customerName.textContent =
            customer.name || "Customer";

    }

    if (customerMobile) {

        customerMobile.textContent =
            customer.mobile;

    }

    if (logoutBtn) {

        logoutBtn.addEventListener("click", function() {

            localStorage.removeItem("hnCustomer");

            localStorage.removeItem("hnCustomerToken");

            window.location.replace("login.html");

        });

    }

});
