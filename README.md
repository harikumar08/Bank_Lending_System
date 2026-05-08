# 🏦 Bank Lending System (MERN Stack)

A full-stack Bank Lending System built with the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features
- **Customer Management**: Create and view customer profiles.
- **Loan Management**: Create loans with automatic interest and EMI calculation.
- **Payment Processing**: Record EMI and Lump Sum payments.
- **Ledger & Overview**: View detailed transaction history and account summaries.
- **Data Integrity**: Global validation with Zod and Mongoose schemas.

## 🛠 Technology Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Axios, Lucide React.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Zod, UUID.
- **Database**: MongoDB.

## 🧩 Project Structure
- `server/`: Node.js Express server with Mongoose models and controllers.
- `client/`: React frontend application.

## ⚙️ Installation & Setup

### Prerequisites
- Node.js & npm
- MongoDB (Local or Atlas)

### 1. Database Configuration
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bank_lending_db
```

### 2. Install Dependencies
From the root directory:
```bash
npm install
cd server && npm install
cd ../client && npm install
```
Or use the helper command:
```bash
npm run install-all
```

### 3. Run the Application
From the root directory:
```bash
npm run dev
```
This starts both the frontend (Vite) and backend (Nodemon) concurrently.

## 📡 API Endpoints
- `GET /api/customers`: List all customers.
- `POST /api/customers`: Create a new customer.
- `GET /api/loans/stats`: Global dashboard statistics.
- `POST /api/loans`: Create a new loan.
- `POST /api/payments`: Record a payment.
- `GET /api/payments/ledger/:loanId`: Get full loan ledger.
- `GET /api/customers/:id/overview`: Get customer account overview.
