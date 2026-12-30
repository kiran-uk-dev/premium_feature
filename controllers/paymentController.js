const Order = require('../models/order');
const cashfreeService = require('../services/cashfreeService');
const User = require('../models/user');
const jwt = require('jsonwebtoken');

exports.processPayment = async (req, res) => {
    const t = await User.sequelize.transaction();
    try {
        const orderId = `order_${Date.now()}`;
        const orderAmount = 2000;
        const orderCurrency = 'INR';
        const customerId = req.user.userId || req.user.id;
        const customerPhone = "9999999999";

        const paymentSessionId = await cashfreeService.createCashfreeOrder(
            orderId,
            orderAmount,
            orderCurrency,
            customerId,
            customerPhone,
            req.user
        );

        await Order.create({
            orderId: orderId,
            status: 'PENDING',
            user_id: customerId
        }, { transaction: t });

        await t.commit();

        return res.status(201).json({
            paymentSessionId,
            orderId
        });
    } catch (err) {
        await t.rollback();
        console.error('Process Payment Error:', err.response?.data || err.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to initiate payment',
            error: err.message
        });
    }
};

exports.getPaymentStatus = async (req, res) => {
    const t = await User.sequelize.transaction();
    try {
        const { orderId } = req.body;
        const order = await Order.findOne({
            where: { orderId },
            transaction: t
        });

        if (!order) {
            await t.rollback();
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const result = await cashfreeService.getPaymentStatus(orderId);

        if (result.status === 'SUCCESSFUL') {
            const userId = req.user.userId || req.user.id;

            await Promise.all([
                order.update({
                    paymentId: result.paymentId,
                    paymentMethod: result.paymentMethod,
                    status: 'SUCCESSFUL'
                }, { transaction: t }),
                User.update(
                    { isPremiumUser: true },
                    { where: { id: userId }, transaction: t }
                )
            ]);

            await t.commit();

            const token = jwt.sign(
                { userId: userId, name: req.user.name, isPremiumUser: true },
                'secret key'
            );

            return res.status(202).json({
                success: true,
                message: 'Transaction successful',
                token: token
            });
        } else {
            await order.update({ status: 'FAILED' }, { transaction: t });
            await t.commit();

            return res.status(400).json({
                success: false,
                message: 'TRANSACTION FAILED'
            });
        }
    } catch (err) {
        await t.rollback();
        console.error('Get Payment Status Error:', err.response?.data || err.message);

        if (req.body.orderId) {
            const failTx = await User.sequelize.transaction();
            try {
                await Order.update(
                    { status: 'FAILED' },
                    { where: { orderId: req.body.orderId }, transaction: failTx }
                );
                await failTx.commit();
            } catch (updateErr) {
                await failTx.rollback();
            }
        }

        return res.status(500).json({
            success: false,
            message: 'TRANSACTION FAILED'
        });
    }
};
