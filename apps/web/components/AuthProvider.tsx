"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthModal, type AuthMode } from "@/components/AuthModal";
import { clearLogin, getToken, getUsername, saveLogin } from "@/lib/auth";

type Auth = {
  loading: boolean; // true until we know if the user is signed in
  username: string | null; // null when signed out
  signIn: (token: string, username: string) => void;
  signOut: () => void;
  openAuth: (mode: AuthMode) => void; // opens the sign in / create account popup
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}

// Wraps the whole app: knows who is signed in, and shows the popup when a button opens it.
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
  const [mode, setMode] = useState<AuthMode | null>(null); // null when the popup is closed

  // localStorage only exists in the browser, so read it after the page loads
  useEffect(() => {
    if (getToken()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUsername(getUsername() || "Account");
    }
    setLoading(false);
  }, []);

  const signIn = (token: string, name: string) => {
    saveLogin(token, name);
    setUsername(name);
    setMode(null);
  };

  const signOut = useCallback(() => {
    clearLogin();
    setUsername(null);
  }, []);

  return (
    <AuthContext.Provider value={{ loading, username, signIn, signOut, openAuth: setMode }}>
      {children}
      {mode && <AuthModal mode={mode} onModeChange={setMode} onClose={() => setMode(null)} />}
    </AuthContext.Provider>
  );
}
