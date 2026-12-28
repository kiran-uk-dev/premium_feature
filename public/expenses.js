/* global Cashfree, axios */

const form = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');
const message = document.getElementById('message');
const buyPremiumBtn = document.getElementById('buy-premium-btn');
const premiumBanner = document.getElementById('premium-banner');
const leaderboardList = document.getElementById('leaderboard-list');
const showLeaderboardBtn = document.getElementById('show-leaderboard-btn');

const API = '/api/expenses';

const cashfree = Cashfree({
    mode: "sandbox"
});

const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/login.html';
}

function parseJwt(jwtToken) {
    try {
        const base64Url = jwtToken.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(window.atob(base64));
    } catch (e) {
        return {};
    }
}

function isUserPremium() {
    const decoded = parseJwt(localStorage.getItem('token'));
    return Boolean(decoded.isPremiumUser);
}

async function request(url, options = {}) {
    try {
        const currentToken = localStorage.getItem('token');

        const response = await axios({
            url,
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${currentToken}`
            }
        });

        return response.data;
    } catch (error) {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login.html';
        }

        throw new Error(
            error.response?.data?.message || error.message
        );
    }
}

async function activatePremiumUI() {
    if (premiumBanner) {
        premiumBanner.textContent = 'You are a premium user now';
    }
    if (buyPremiumBtn) {
        buyPremiumBtn.style.display = 'none';
    }
    await loadLeaderboard();
}

async function loadLeaderboard() {
    try {
        const users = await request('/api/premium/leaderboard');
        leaderboardList.replaceChildren();

        users.forEach((user, index) => {
            const li = document.createElement('li');
            li.textContent = `#${index + 1} Name: ${user.name} - Total Expense: ₹${Number(user.totalExpenses || 0).toFixed(2)}`;
            leaderboardList.appendChild(li);
        });
    } catch (error) {
        console.error('Leaderboard error:', error.message);
    }
}

async function checkPremiumOnLoad() {
    if (isUserPremium()) {
        await activatePremiumUI();
    }
}

async function getExpenses() {
    try {
        const expenses = await request(API);

        expenseList.replaceChildren();

        if (expenses.length === 0) {
            const cell = expenseList.insertRow().insertCell();
            cell.colSpan = 4;
            cell.textContent = 'No expenses added yet';
            return;
        }

        expenses.forEach((expense) => {
            const row = expenseList.insertRow();

            row.insertCell().textContent = `₹${Number(expense.amount).toFixed(2)}`;
            row.insertCell().textContent = expense.description;
            row.insertCell().textContent = expense.category;

            const button = document.createElement('button');
            button.textContent = 'Delete';
            button.className = 'delete-btn';
            button.type = 'button';

            button.addEventListener('click', async () => {
                if (!confirm('Delete this expense?')) return;

                try {
                    const data = await request(`${API}/${expense.id}`, { method: 'DELETE' });
                    message.textContent = data.message;
                    await getExpenses();
                    if (isUserPremium()) {
                        await loadLeaderboard();
                    }
                } catch (error) {
                    message.textContent = error.message;
                }
            });

            row.insertCell().appendChild(button);
        });
    } catch (error) {
        message.textContent = error.message;
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const expense = {
        amount: Number(document.getElementById('amount').value),
        description: document.getElementById('description').value.trim(),
        category: document.getElementById('category').value
    };

    try {
        const data = await request(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            data: expense
        });

        message.textContent = data.message;
        form.reset();
        await getExpenses();
        if (isUserPremium()) {
            await loadLeaderboard();
        }
    } catch (error) {
        message.textContent = error.message;
    }
});

if (buyPremiumBtn) {
    buyPremiumBtn.addEventListener('click', async () => {
        try {
            const orderData = await request('/api/purchase/premiummembership', {
                method: 'POST'
            });

            const { paymentSessionId, orderId } = orderData;

            await cashfree.checkout({
                paymentSessionId: paymentSessionId,
                redirectTarget: '_modal'
            });

            const statusData = await request('/api/purchase/updatetransactionstatus', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                data: { orderId }
            });

            if (statusData.success) {
                if (statusData.token) {
                    localStorage.setItem('token', statusData.token);
                }
                alert('Transaction successful! You are now a Premium User.');
                await activatePremiumUI();
            } else {
                alert('TRANSACTION FAILED.');
            }
        } catch (error) {
            console.error('Payment Error:', error);
            alert('TRANSACTION FAILED.');
        }
    });
}

if (showLeaderboardBtn) {
    showLeaderboardBtn.addEventListener('click', loadLeaderboard);
}

getExpenses();
checkPremiumOnLoad();
