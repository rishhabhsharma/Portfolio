const TOKEN_KEY = "arcloom-admin-token";
const EMAIL_KEY = "arcloom-admin-email";

export const setAdminSession = (token, email) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EMAIL_KEY, email);
};

export const getAdminToken = () => localStorage.getItem(TOKEN_KEY);
export const getAdminEmail = () => localStorage.getItem(EMAIL_KEY);

export const clearAdminSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EMAIL_KEY);
};
