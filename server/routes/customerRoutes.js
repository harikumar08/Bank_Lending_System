const express = require('express');
const router = express.Router();
const { getCustomers, createCustomer, getCustomerById, getAccountOverview } = require('../controllers/customerController');

router.get('/', getCustomers);
router.post('/', createCustomer);
router.get('/:id', getCustomerById);
router.get('/:id/overview', getAccountOverview);

module.exports = router;
