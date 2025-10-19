// import React, {
//   createContext,
//   useState,
//   useContext,
//   ReactNode,
//   useEffect,
// } from "react";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Cookies } from "@react-native-cookies/cookies";

// interface User {
//   email: string;
//   role: string;
//   fullName?: string;
//   specialty?: string;
//   experience?: string;
//   location?: string;
//   selectedCountry?: string;
// }

// interface AuthContextType {
//   user: User | null;
//   setUser: (user: User | null) => void;
//   login: (email: string, password: string) => Promise<void>;
//   logout: () => Promise<void>;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);

//   const API_BASE = "https://tu-backend.com";

//   const getCookieHeader = async (): Promise<string> => {
//     const cookies = await Cookies.get(API_BASE);
//     return Object.entries(cookies)
//       .map(([k, v]) => `${k}=${v.value}`)
//       .join("; ");
//   };

//   const login = async (email: string, password: string) => {
//     try {
//       // 1. Obtener CSRF token
//       await fetch(`${API_BASE}/sanctum/csrf-cookie`, {
//         method: "GET",
//       });

//       // 2. Login request
//       const csrfHeader = await getCookieHeader();

//       const response = await fetch(`${API_BASE}/api/login`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Cookie: csrfHeader,
//         },
//         body: JSON.stringify({ email, password }),
//       });

//       if (!response.ok) throw new Error("Credenciales incorrectas");

//       // 3. Obtener usuario
//       await fetchUser();
//     } catch (error) {
//       console.error("Error en login:", error);
//       throw error;
//     }
//   };

//   const fetchUser = async () => {
//     try {
//       const cookieHeader = await getCookieHeader();

//       const response = await fetch(`${API_BASE}/api/user`, {
//         method: "GET",
//         headers: {
//           Cookie: cookieHeader,
//         },
//       });

//       if (!response.ok) throw new Error("No autenticado");

//       const userData = await response.json();
//       setUser(userData);
//       await AsyncStorage.setItem("user", JSON.stringify(userData));
//     } catch (error) {
//       console.error("Error al obtener el usuario:", error);
//     }
//   };

//   const logout = async () => {
//     try {
//       const cookieHeader = await getCookieHeader();

//       await fetch(`${API_BASE}/api/logout`, {
//         method: "POST",
//         headers: {
//           Cookie: cookieHeader,
//         },
//       });

//       await Cookies.clearAll(); // limpia cookies
//     } catch (error) {
//       console.error("Error al cerrar sesión:", error);
//     } finally {
//       setUser(null);
//       await AsyncStorage.removeItem("user");
//     }
//   };

//   useEffect(() => {
//     const loadUser = async () => {
//       try {
//         const storedUser = await AsyncStorage.getItem("user");
//         if (storedUser) {
//           setUser(JSON.parse(storedUser));
//         }

//         await fetchUser(); // Verifica si hay sesión activa
//       } catch (error) {
//         console.error("Error al cargar el usuario:", error);
//       }
//     };

//     loadUser();
//   }, []);

//   return (
//     <AuthContext.Provider value={{ user, setUser, login, logout }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error("useAuth must be used within an AuthProvider");
//   }
//   return context;
// };

// export default AuthProvider;
