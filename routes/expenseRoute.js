const express = require('express');
const router = express.Router();

const {addExpense, getExpenses, deleteExpense} = require('../controllers/expenseController');

const requireAuth = require('../middleware/requireAuth');

router.use(requireAuth);
router.post('/',requireAuth ,addExpense);
router.get('/',requireAuth ,getExpenses);
router.delete('/:id', requireAuth,deleteExpense);

module.exports = router;