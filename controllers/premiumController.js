const User = require('../models/user');
const Expense = require('../models/expense');

const getUserLeaderboard = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: [
                'id',
                'name',
                [
                    User.sequelize.fn(
                        'COALESCE',
                        User.sequelize.fn('SUM', User.sequelize.col('expenses.amount')),
                        0
                    ),
                    'totalExpenses'
                ]
            ],
            include: [{
                model: Expense,
                attributes: [] // Only join for the SUM calculation, don't fetch individual rows
            }],
            group: ['user.id', 'user.name'],
            order: [[User.sequelize.literal('totalExpenses'), 'DESC']]
        });

        return res.status(200).json(users);
    } catch (error) {
        console.error('Leaderboard Error:', error);
        return res.status(500).json({ message: 'Failed to load leaderboard' });
    }
};

module.exports = { getUserLeaderboard };
