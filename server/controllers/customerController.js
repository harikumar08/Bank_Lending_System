const Customer = require('../models/Customer');
const Loan = require('../models/Loan');
const Payment = require('../models/Payment');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');

const customerSchema = z.object({
  name: z.string().min(2).max(255)
});

const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ created_at: -1 });
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createCustomer = async (req, res) => {
  try {
    const validatedData = customerSchema.parse(req.body);
    const customer = new Customer({
      customer_id: uuidv4(),
      name: validatedData.name
    });
    await customer.save();
    res.status(201).json(customer);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findOne({ customer_id: req.params.id });
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAccountOverview = async (req, res) => {
  try {
    const customerId = req.params.id;
    
    const loans = await Loan.find({ customer_id: customerId });
    
    const loanSummaries = await Promise.all(loans.map(async (loan) => {
      const payments = await Payment.find({ loan_id: loan.loan_id });
      const amount_paid = payments.reduce((sum, p) => sum + p.amount, 0);
      const balance_amount = Math.max(0, loan.total_amount - amount_paid);
      
      const emis_left = loan.monthly_emi > 0 ? Math.ceil(balance_amount / loan.monthly_emi) : 0;

      return {
        loan_id: loan.loan_id,
        principal: loan.principal_amount,
        total_amount: loan.total_amount,
        total_interest: loan.total_amount - loan.principal_amount,
        emi_amount: loan.monthly_emi,
        amount_paid,
        emis_left,
        status: balance_amount <= 0 ? 'PAID_OFF' : 'ACTIVE'
      };
    }));

    res.json({
      customer_id: customerId,
      total_loans: loans.length,
      loans: loanSummaries
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getCustomers,
  createCustomer,
  getCustomerById,
  getAccountOverview
};
