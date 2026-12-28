const User = require('../models/user');

const getUserLeaderboard = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: [
                'id',
                'name',
                [
                    User.sequelize.literal(`(
                        SELECT COALESCE(SUM(amount), 0)
                        FROM expenses
                        WHERE expenses.user_id = user.id
                    )`),
                    'totalExpenses'
                ]
            ],
            order: [[User.sequelize.literal('totalExpenses'), 'DESC']]
        });

        return res.status(200).json(users);
    } catch (error) {
        console.error('Leaderboard Error:', error);
        return res.status(500).json({ message: 'Failed to load leaderboard' });
    }
};

module.exports = { getUserLeaderboard };
