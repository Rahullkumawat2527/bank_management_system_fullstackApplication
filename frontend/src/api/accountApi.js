import api from './axiosConfig';

export const accountApi = {
  getMyAccounts: () => api.get('/accounts'),
  getAccount: (accountNumber) => api.get(`/accounts/${accountNumber}`),
  createAccount: (accountType) => api.post('/accounts', { accountType }),
};
