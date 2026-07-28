import api from './axiosConfig';

export const transactionApi = {
  deposit: (accountNumber, amount, description) =>
    api.post('/transactions/deposit', { accountNumber, amount, description }),

  withdraw: (accountNumber, amount, description) =>
    api.post('/transactions/withdraw', { accountNumber, amount, description }),

  transfer: (fromAccountNumber, toAccountNumber, amount, description) =>
    api.post('/transactions/transfer', { fromAccountNumber, toAccountNumber, amount, description }),

  getHistory: (accountNumber, page = 0, size = 20) =>
    api.get(`/transactions/history/${accountNumber}`, { params: { page, size } }),
};
