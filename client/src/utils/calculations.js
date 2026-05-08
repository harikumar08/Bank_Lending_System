export const calculateLoan = (
  principal,
  years,
  interestRate
) => {
  // Simple Interest: I = P * N * R
  const total_interest = principal * years * (interestRate / 100);
  
  // Total Amount: A = P + I
  const total_amount = principal + total_interest;
  
  // Monthly EMI: A / (N * 12)
  const monthly_emi = total_amount / (years * 12);
  
  return {
    total_interest,
    total_amount,
    monthly_emi
  };
};

export const calculateRemainingEMIs = (
  remainingBalance,
  monthlyEMI
) => {
  if (remainingBalance <= 0) return 0;
  return Math.ceil(remainingBalance / monthlyEMI);
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};