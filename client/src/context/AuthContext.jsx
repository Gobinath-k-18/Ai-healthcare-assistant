import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const saveAuthData = (token, userData) => {
    if (token) {
      localStorage.setItem(
        "healthcare_token",
        token
      );

      api.defaults.headers.common.Authorization =
        `Bearer ${token}`;
    }

    if (userData) {
      localStorage.setItem(
        "healthcare_user",
        JSON.stringify(userData)
      );
    }
  };

  const clearAuthData = () => {
    localStorage.removeItem(
      "healthcare_token"
    );

    localStorage.removeItem(
      "healthcare_user"
    );

    delete api.defaults.headers.common.Authorization;

    setUser(null);
  };

  const fetchProfile = async () => {
    try {
      const response = await api.get(
        "/auth/profile"
      );

      const profileUser =
        response.data?.user ||
        response.data;

      if (!profileUser) {
        throw new Error(
          "Profile user data not received"
        );
      }

      setUser(profileUser);

      localStorage.setItem(
        "healthcare_user",
        JSON.stringify(profileUser)
      );

      return profileUser;
    } catch (error) {
      console.error(
        "Fetch profile error:",
        error.response?.data ||
          error.message
      );

      clearAuthData();

      return null;
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token =
          localStorage.getItem(
            "healthcare_token"
          );

        const storedUser =
          localStorage.getItem(
            "healthcare_user"
          );

        if (!token) {
          clearAuthData();
          return;
        }

        api.defaults.headers.common.Authorization =
          `Bearer ${token}`;

        if (storedUser) {
          try {
            const parsedUser =
              JSON.parse(storedUser);

            setUser(parsedUser);
          } catch (error) {
            console.error(
              "Stored user parse error:",
              error
            );

            localStorage.removeItem(
              "healthcare_user"
            );
          }
        }

        await fetchProfile();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (
    email,
    password
  ) => {
    const response = await api.post(
      "/auth/login",
      {
        email,
        password,
      }
    );

    const token =
      response.data?.token;

    const loggedInUser =
      response.data?.user;

    if (!token) {
      throw new Error(
        "Authentication token not received"
      );
    }

    if (!loggedInUser) {
      throw new Error(
        "User information not received"
      );
    }

    saveAuthData(
      token,
      loggedInUser
    );

    setUser(loggedInUser);

    return response.data;
  };

  const register = async (
    name,
    email,
    password,
    role
  ) => {
    const response = await api.post(
      "/auth/register",
      {
        name,
        email,
        password,
        role,
      }
    );

    return response.data;
  };

  const logout = () => {
    clearAuthData();
  };

  const refreshUser = async () => {
    setLoading(true);

    try {
      return await fetchProfile();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};