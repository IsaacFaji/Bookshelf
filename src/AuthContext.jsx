import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  login as apiLogin,
  verifyLogin as apiVerifyLogin,
  logout as apiLogout,
  getCurrentUser
} from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    async function restoreSession() {
      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch (error) {
        setUser(null);

        if (error.status !== 401) {
          setAuthError(
            "Unable to check your login session."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  // Stage 1: Request verification code
  async function login(email, password) {
    const data = await apiLogin(email, password);

    setAuthError(null);

    return data;
  }

  // Stage 2: Complete authentication
  async function verifyLogin(challengeId, code) {
    const data = await apiVerifyLogin(
      challengeId,
      code
    );

    setUser(data.user);
    setAuthError(null);

    return data;
  }

  async function logout() {
    await apiLogout();

    setUser(null);
    setAuthError(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        login,
        verifyLogin,
        logout,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
