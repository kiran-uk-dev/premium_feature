const Expense = require('../models/expense');
const User = require('../models/user');
const categories = [
    'Food',
    'Petrol',
    'Shopping',
    'Movie',
    'Travel',
    'Other'
];

const addExpense = async (req, res) => {
    const { amount, description, category } = req.body;
    const value = Number(amount);

    if (
        !Number.isFinite(value) ||
        value < 0.01 ||
        value > 99999999.99 ||
        typeof description !== 'string' ||
        !description.trim() ||
        description.trim().length > 255 ||
        !categories.includes(category)
    ) {
        return res.status(400).json({
            message: 'Enter valid expense details'
        });
    }

const t = await User.sequelize.transaction();
    try {
        const formattedAmount = Number(value.toFixed(2));

        const newExpense = await Expense.create({
            user_id: req.user.userId,
            amount: value.toFixed(2),
            description: description.trim(),
            category: category
        }, { transaction: t });

        await User.increment('totalExpenses', {
            by: formattedAmount,
            where: { id: req.user.userId },
            transaction: t
        });

        await t.commit();

        return res.status(201).json({
            message: 'Expense added successfully',
            expense: newExpense
        });
    } catch (error) {
        await t.rollback();
        console.error(error);

        return res.status(500).json({
            message: 'Could not add expense'
        });
    }
};

const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll({
            where: { user_id: req.user.userId },
            attributes: ['id', 'amount', 'description', 'category'],
            order: [['id', 'DESC']]
        });

        return res.status(200).json(expenses);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Could not fetch expenses'
        });
    }
};

const deleteExpense = async (req, res) => {
const t = await User.sequelize.transaction();
    try {
        const expense = await Expense.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.userId
            },
            transaction: t
        });

        if (!expense) {
            await t.rollback();
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        const expenseAmount = Number(expense.amount);

        await expense.destroy({ transaction: t });

        await User.decrement('totalExpenses', {
            by: expenseAmount,
            where: { id: req.user.userId },
            transaction: t
        });

        await t.commit();

        return res.status(200).json({
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        await t.rollback();
        console.error(error);

        return res.status(500).json({
            message: 'Could not delete expense'
        });
    }
};

module.exports = {
    addExpense,
    getExpenses,
    deleteExpense
};
