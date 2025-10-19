import React, { createContext, useState, useContext, ReactNode, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import axios from "axios";

interface User {
  email: string;
  role: string;
  fullName?: string;
  specialty?: string;
  experience?: string;
  location?: string;
  selectedCountry?: string;
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE = "https://tu-backend.com";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // importante para CSRF y cookies en Laravel
});

// Interceptor para guardar cookies de respuesta
api.interceptors.response.use(async (response) => {
  const setCookie = response.headers["set-cookie"];
  if (setCookie) {
    await SecureStore.setItemAsync("cookie", Array.isArray(setCookie) ? setCookie.join("; ") : setCookie);
  }
  return response;
});

// Interceptor para adjuntar cookies en cada request
api.interceptors.request.use(async (config) => {
  const cookie = await SecureStore.getItemAsync("cookie");
  if (cookie) {
    config.headers["Cookie"] = cookie;
  }
  return config;
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string) => {
    try {
      // 1. Obtener CSRF token
      await api.get("/sanctum/csrf-cookie");

      // 2. Login
      await api.post("/api/login", { email, password });

      // 3. Obtener usuario
      await fetchUser();
    } catch (error) {
      console.error("Error en login:", error);
      throw error;
    }
  };

  const fetchUser = async () => {
    try {
      const { data } = await api.get<User>("/api/user");
      setUser(data);
      await AsyncStorage.setItem("user", JSON.stringify(data));
    } catch (error) {
      console.error("Error al obtener el usuario:", error);
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/logout");
      await SecureStore.deleteItemAsync("cookie");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
      setUser(null);
      await AsyncStorage.removeItem("user");
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        await fetchUser(); // Verifica si hay sesión activa
      } catch (error) {
        console.error("Error al cargar el usuario:", error);
      }
    };
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthProvider;
