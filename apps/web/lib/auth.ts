const TOKEN_KEY = "auth_token";
const USERNAME_KEY = "username";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

// only used to show who is signed in
export function getUsername(): string | null {
  return localStorage.getItem(USERNAME_KEY);
}

export function saveLogin(token: string, username: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
}

export function clearLogin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}
