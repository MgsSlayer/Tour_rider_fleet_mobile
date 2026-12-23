import * as SecureStore from "expo-secure-store";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

import { api, setAuthToken, setUnauthorizedHandler } from "@/api/client";

export type AdminUser = { id: string; name: string; email: string; role: string };
type Session = { token: string; user: AdminUser };
type Status = "loading" | "signedIn" | "signedOut";

type Auth = {
  status: Status;
  user: AdminUser | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
};

// encrypted on the device (Android Keystore / iOS Keychain), unlike the web's sessionStorage
const STORE_KEY = "trAdminSession";

const AuthContext = createContext<Auth | null>(null);

// read the token's own expiry so a stale session is dropped before any request
function isExpired(token: string) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, "=")));
    return typeof exp !== "number" || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

async function restoreSession(): Promise<Session | null> {
  try {
    const saved = await SecureStore.getItemAsync(STORE_KEY);
    const session: Session | null = saved ? JSON.parse(saved) : null;
    return session && !isExpired(session.token) ? session : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<AdminUser | null>(null);

  function start(session: Session) {
    setAuthToken(session.token);
    setUser(session.user);
    setStatus("signedIn");
  }

  function signOut() {
    setAuthToken(null);
    setUser(null);
    setStatus("signedOut");
    SecureStore.deleteItemAsync(STORE_KEY).catch(() => {});
  }

  async function signIn(email: string, password: string) {
    const session = await api<Session>("/api/auth/login", { method: "POST", body: { email, password } });
    await SecureStore.setItemAsync(STORE_KEY, JSON.stringify(session));
    start(session);
  }

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    restoreSession().then((session) => (session ? start(session) : setStatus("signedOut")));
  }, []);

  return <AuthContext.Provider value={{ status, user, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}
