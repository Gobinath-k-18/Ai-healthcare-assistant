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

  const fetchProfile = async () => {
    try {
      const response = await api.get("/auth/profile");

      const profileUser =
        response.data?.user ||
        response.data?.data?.user ||
        response.data;

      setUser(profileUser);
    } catch (error) {
      console.error(
        "Fetch profile error:",
        error.response?.data || error.message
      );

      localStorage.removeItem("healthcare_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("healthcare_token");

    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const token =
      response.data?.token ||
      response.data?.accessToken ||
      response.data?.data?.token;

    const loggedInUser =
      response.data?.user ||
      response.data?.data?.user;

    console.log("Login response:", response.data);

    if (!token) {
      throw new Error("Token not received from server");
    }

    localStorage.setItem("healthcare_token", token);
    setUser(loggedInUser || null);

    return {
      ...response.data,
      token,
      user: loggedInUser,
    };
  };

  const register = async (
    name,
    email,
    password,
    role
  ) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
      role,
    });

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("healthcare_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};