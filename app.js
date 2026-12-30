require('dotenv').config();
const express = require('express');
const path = require('path');

const sequelize = require('./utils/database');
const User = require('./models/user');
const Expense = require('./models/expense');
const Order = require('./models/order');

const userRoutes = require('./routes/userRoute');
const expenseRoutes = require('./routes/expenseRoute');
const paymentRoutes = require('./routes/paymentRoute');
const premiumRoutes = require('./routes/premiumRoute');
const app = express();

app.use(express.json());

User.hasMany(Expense, { foreignKey: 'user_id' });
Expense.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

app.get('/', (req, res) => {
    res.redirect('/login.html');
});

app.get('/expenses', (req, res) => {
    res.sendFile(path.join(__dirname, 'private', 'expenses.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', userRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/purchase', paymentRoutes);
app.use('/api/premium', premiumRoutes);

sequelize.sync({ alter: true })
    .then(async () => {
        const totals = await Expense.findAll({
            attributes: [
                'user_id',
                [sequelize.fn('SUM', sequelize.col('amount')), 'total']
            ],
            group: ['user_id'],
            raw: true
        });

        await Promise.all(
            totals.map((item) =>
                User.update(
                    { totalExpenses: item.total },
                    { where: { id: item.user_id } }
                )
            )
        );

        app.listen(3000, () => {
            console.log('Server running on http://localhost:3000');
        });
    })
    .catch((err) => {
        console.error('Database sync error:', err);
    });
