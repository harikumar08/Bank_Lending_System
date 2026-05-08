const express = require('express');
const router = express.Router();
const { getLoans, createLoan, getLoanById, getDashboardStats } = require('../controllers/loanController');

router.get('/', getLoans);
router.get('/stats', getDashboardStats);
router.post('/', createLoan);
router.get('/:id', getLoanById);

module.exports = router;
