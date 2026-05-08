const Loan = require('../models/Loan');
const Payment = require('../models/Payment');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');

const paymentSchema = z.object({
  loan_id: z.string(),
  amount: z.number().positive(),
  payment_type: z.enum(['EMI', 'LUMP_SUM'])
});

const getPaymentsByLoanId = async (req, res) => {
  try {
    const payments = await Payment.find({ loan_id: req.params.loanId }).sort({ payment_date: 1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const mongoose = require('mongoose');

const createPayment = async (req, res) => {
  try {
    const validatedData = paymentSchema.parse(req.body);
    
    // 1. Find the loan
    const loan = await Loan.findOne({ loan_id: validatedData.loan_id });
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    // 2. Check on balance (with fallback for old records)
    let currentBalance = loan.outstanding_balance;
    if (currentBalance === undefined || currentBalance === null) {
      const existingPayments = await Payment.find({ loan_id: validatedData.loan_id });
      const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
      currentBalance = loan.total_amount - totalPaid;
    }

    if (validatedData.amount > currentBalance + 0.01) {
      return res.status(400).json({ error: `Payment exceeds remaining balance of ₹${currentBalance.toFixed(2)}` });
    }

    // 3. Create the payment document
    const payment = new Payment({
      payment_id: uuidv4(),
      loan_id: validatedData.loan_id,
      amount: validatedData.amount,
      payment_type: validatedData.payment_type
    });
    await payment.save();

    // 4. Update the loan balance and status
    const newBalance = Math.max(0, currentBalance - validatedData.amount);
    loan.outstanding_balance = newBalance;
    if (newBalance <= 0) {
      loan.status = 'PAID_OFF';
    }
    await loan.save();
    
    res.status(201).json(payment);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
};

const getLedger = async (req, res) => {
  try {
    const loanId = req.params.loanId;
    
    const loan = await Loan.findOne({ loan_id: loanId });
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }

    const paymentRows = await Payment.find({ loan_id: loanId }).sort({ payment_date: 1 });

    const transactions = [
      {
        transaction_id: `LOAN_CREATE_${loan.loan_id}`,
        date: loan.created_at,
        amount: loan.principal_amount,
        type: 'LOAN_DISBURSED'
      },
      ...paymentRows.map(p => ({
        transaction_id: p.payment_id,
        date: p.payment_date,
        amount: p.amount,
        type: p.payment_type
      }))
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const amount_paid = paymentRows.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      loan_id: loan.loan_id,
      customer_id: loan.customer_id,
      principal: loan.principal_amount,
      total_amount: loan.total_amount,
      monthly_emi: loan.monthly_emi,
      amount_paid,
      balance_amount: loan.outstanding_balance,
      emis_left: loan.monthly_emi > 0 ? Math.ceil(loan.outstanding_balance / loan.monthly_emi) : 0,
      status: loan.status,
      transactions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getPaymentsByLoanId,
  createPayment,
  getLedger
};
