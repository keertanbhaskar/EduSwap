export const getToken = (): string | null => {
  return localStorage.getItem('adminToken');
};

export const getAdmin = (): any | null => {
  const adminData = localStorage.getItem('adminData');
  return adminData ? JSON.parse(adminData) : null;
};

export const setAuth = (token: string, admin: any): void => {
  localStorage.setItem('adminToken', token);
  localStorage.setItem('adminData', JSON.stringify(admin));
};

export const clearAuth = (): void => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminData');
};

export const isAuthenticated = (): boolean => {
  return !!getToken();
};
