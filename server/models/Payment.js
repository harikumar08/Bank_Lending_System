const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  payment_id: {
    type: String,
    required: true,
    unique: true
  },
  loan_id: {
    type: String,
    required: true,
    ref: 'Loan'
  },
  amount: {
    type: Number,
    required: true
  },
  payment_type: {
    type: String,
    enum: ['EMI', 'LUMP_SUM'],
    required: true
  },
  payment_date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Payment', paymentSchema);
