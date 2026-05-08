const Customer = require('../models/Customer');
const Loan = require('../models/Loan');
const Payment = require('../models/Payment');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');

const loanSchema = z.object({
  customer_id: z.string(),
  principal_amount: z.number().positive(),
  interest_rate: z.number().positive(),
  tenure: z.number().int().positive()
});

const calculateLoanDetails = (principal, rate, tenure) => {
  const total_amount = principal + (principal * (rate / 100) * (tenure / 12));
  const monthly_emi = total_amount / tenure;
  return { total_amount, monthly_emi };
};

const getLoans = async (req, res) => {
  try {
    const { customer_id } = req.query;
    let filter = {};
    if (customer_id) {
      filter.customer_id = customer_id;
    }
    const loans = await Loan.find(filter).sort({ created_at: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createLoan = async (req, res) => {
  try {
    const validatedData = loanSchema.parse(req.body);
    const { total_amount, monthly_emi } = calculateLoanDetails(
      validatedData.principal_amount,
      validatedData.interest_rate,
      validatedData.tenure
    );

    const loan = new Loan({
      loan_id: uuidv4(),
      customer_id: validatedData.customer_id,
      principal_amount: validatedData.principal_amount,
      interest_rate: validatedData.interest_rate,
      tenure: validatedData.tenure,
      total_amount,
      monthly_emi,
      outstanding_balance: total_amount,
      status: 'ACTIVE'
    });

    await loan.save();
    res.status(201).json(loan);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
};

const getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findOne({ loan_id: req.params.id });
    if (!loan) {
      return res.status(404).json({ error: 'Loan not found' });
    }
    res.json(loan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const loans = await Loan.find();
    const customers = await Customer.find();
    const payments = await Payment.find();
    
    const totalLoansAmount = loans.reduce((sum, loan) => sum + loan.principal_amount, 0);
    const totalPaymentsAmount = payments.reduce((sum, payment) => sum + payment.amount, 0);
    
    const totalValue = loans.reduce((sum, loan) => sum + loan.total_amount, 0);
    const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalOutstanding = totalValue - totalPaid;

    // Calculate active loans (simple version)
    // For a more accurate count, we'd check each loan's balance
    let activeLoans = 0;
    for (const loan of loans) {
      const loanPayments = payments.filter(p => p.loan_id === loan.loan_id);
      const paid = loanPayments.reduce((s, p) => s + p.amount, 0);
      if (paid < loan.total_amount) {
        activeLoans++;
      }
    }

    const paidOffLoans = loans.length - activeLoans;

    // Recent transactions with customer names
    // This is a bit manual since we have custom IDs, but doable
    const recentPaymentsRaw = await Payment.find()
      .sort({ payment_date: -1 })
      .limit(5);
    
    const recentPayments = await Promise.all(recentPaymentsRaw.map(async (p) => {
      const loan = await Loan.findOne({ loan_id: p.loan_id });
      const customer = loan ? await Customer.findOne({ customer_id: loan.customer_id }) : null;
      return {
        ...p.toObject(),
        customer_name: customer ? customer.name : 'Unknown'
      };
    }));

    res.json({
      totalCustomers: customers.length,
      totalLoans: loans.length,
      activeLoans,
      paidOffLoans,
      totalDisbursed: totalLoansAmount,
      totalOutstanding,
      totalCollected: totalPaymentsAmount,
      recentPayments
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getLoans,
  createLoan,
  getLoanById,
  getDashboardStats
};
