import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export class DataService {
  // Customers
  static async getCustomers() {
    const response = await api.get('/customers');
    return response.data;
  }

  static async createCustomer(name) {
    const response = await api.post('/customers', { name });
    return response.data;
  }

  static async getCustomerById(customerId) {
    try {
      const response = await api.get(`/customers/${customerId}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  // Loans
  static async getLoans(customerId) {
    const response = await api.get('/loans', {
      params: { customer_id: customerId }
    });
    return response.data;
  }

  static async createLoan(loan) {
    const response = await api.post('/loans', loan);
    return response.data;
  }

  static async getLoanById(loanId) {
    try {
      const response = await api.get(`/loans/${loanId}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  // Payments
  static async createPayment(payment) {
    const response = await api.post('/payments', payment);
    return response.data;
  }

  static async getPaymentsByLoanId(loanId) {
    const response = await api.get(`/payments/loan/${loanId}`);
    return response.data;
  }

  // Business Logic
  static async getLedger(loanId) {
    try {
      const response = await api.get(`/payments/ledger/${loanId}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  static async getAccountOverview(customerId) {
    try {
      const response = await api.get(`/customers/${customerId}/overview`);
      return response.data;
    } catch (error) {
      return null;
    }
  }

  static async getDashboardStats() {
    const response = await api.get('/loans/stats');
    return response.data;
  }

  // Deprecated or Mocked
  static initializeSampleData() {
    console.log('Sample data initialization moved to backend or manual process.');
  }
}