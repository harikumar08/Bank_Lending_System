const express = require('express');
const router = express.Router();
const { getPaymentsByLoanId, createPayment, getLedger } = require('../controllers/paymentController');

router.get('/loan/:loanId', getPaymentsByLoanId);
router.post('/', createPayment);
router.get('/ledger/:loanId', getLedger);

module.exports = router;
