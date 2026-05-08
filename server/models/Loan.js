const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  loan_id: {
    type: String,
    required: true,
    unique: true
  },
  customer_id: {
    type: String,
    required: true,
    ref: 'Customer'
  },
  principal_amount: {
    type: Number,
    required: true
  },
  interest_rate: {
    type: Number,
    required: true
  },
  tenure: {
    type: Number,
    required: true // in months
  },
  total_amount: {
    type: Number,
    required: true
  },
  monthly_emi: {
    type: Number,
    required: true
  },
  outstanding_balance: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'PAID_OFF'],
    default: 'ACTIVE'
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Loan', loanSchema);
