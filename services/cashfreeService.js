const { Cashfree, CFEnvironment } = require("cashfree-pg");

const cashfree = new Cashfree(
    CFEnvironment.SANDBOX,
    process.env.CASHFREE_APP_ID,
    process.env.CASHFREE_SECRET_KEY
);

exports.createCashfreeOrder = async (
    orderId,
    orderAmount = 2000,
    orderCurrency = "INR",
    customerId = 1,
    customerPhone = "9999999999",
    orderUser = {}
) => {
    try {
        const expiryDate = new Date(Date.now() + 60 * 60 * 1000).toISOString();

        const request = {
            order_amount: orderAmount,
            order_currency: orderCurrency,
            order_id: orderId,
            customer_details: {
                customer_id: String(customerId),
                customer_phone: customerPhone,
                customer_email: orderUser.email || "test@example.com"
            },
            order_meta: {
                return_url: `http://localhost:3000/expenses.html?order_id=${orderId}`,
                payment_methods: "cc,dc,upi,nb"
            },
            order_expiry_time: expiryDate
        };

        const response = await cashfree.PGCreateOrder(request);
        return response.data.payment_session_id;
    } catch (err) {
        console.error("Error creating Cashfree order:", err.response?.data || err.message);
        throw err;
    }
};

exports.getPaymentStatus = async (orderId) => {
    try {
        const response = await cashfree.PGOrderFetchPayments(orderId);
        const transactions = response.data || [];

        const successfulTxn = transactions.find(txn => txn.payment_status === "SUCCESS");

        if (successfulTxn) {
            return {
                status: "SUCCESSFUL",
                paymentId: successfulTxn.cf_payment_id,
                paymentMethod: successfulTxn.payment_group
            };
        }
        return { status: "FAILED", paymentId: null, paymentMethod: null };
    } catch (err) {
        console.error("Error fetching payment status:", err.response?.data || err.message);
        throw err;
    }
};
