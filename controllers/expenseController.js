const Expense = require('../models/expense');

const categories = [
    'Food',
    'Petrol',
    'Shopping',
    'Movie',
    'Travel',
    'Other'
];

const addExpense = async (req, res) => {
    try {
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

     
        const newExpense = await Expense.create({
            user_id: req.user.userId, 
            amount: value.toFixed(2),
            description: description.trim(),
            category: category
        });

        return res.status(201).json({
            message: 'Expense added successfully',
            expense: newExpense
        });
    } catch (error) {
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
    try {
        
        const deletedCount = await Expense.destroy({
            where: {
                id: req.params.id,
                user_id: req.user.userId
            }
        });

        if (deletedCount === 0) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        return res.status(200).json({
            message: 'Expense deleted successfully'
        });
    } catch (error) {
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
