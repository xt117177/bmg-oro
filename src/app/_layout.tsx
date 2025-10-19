import "../global.css";
import React from "react";
import { Stack, useSegments } from "expo-router";
import { View, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Contextos
import { AuthProvider } from "../context/AuthProvider";
import { CajaProvider } from "../context/CajaContext";
import { ProductProvider } from "../context/ProductContext";
import { CashRegisterProvider } from "../context/CashRegisterContext";
import { TransactionProvider } from "../context/TransactionContext";
import { DarkModeProvider } from "../context/DarkModeContext";
import { Provider as PaperProvider } from "react-native-paper";

// Componentes
import Footer from "./components/Footer";
import Header from "./components/Header";

export default function RootLayout() {
  const segments = useSegments();
  const isAuthRoute = segments[0] === "auth";

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <AuthProvider>
          <CajaProvider>
            <TransactionProvider>
              <ProductProvider>
                <CashRegisterProvider>
                  <DarkModeProvider>
                    <View style={styles.container}>
                      {/* HEADER */}
                      {!isAuthRoute && (
                        <View style={styles.header}>
                          <Header />
                        </View>
                      )}

                      {/* CONTENIDO CENTRAL */}
                      <View style={styles.content}>
                        <Stack
                          screenOptions={{
                            headerShown: false,
                            contentStyle: { flex: 1, backgroundColor: "#fff" }, // asegura espacio para scroll interno
                          }}
                        >
                          {/* Auth */}
                          <Stack.Screen name="auth/forgot-password" />
                          <Stack.Screen name="auth/reset-password" />
                          <Stack.Screen name="auth/login" />
                          <Stack.Screen name="auth/signup" />
                          <Stack.Screen name="auth/profile" />
                          <Stack.Screen name="auth/not-found" />
                          <Stack.Screen name="auth/recovery-password" />

                          {/* Configuración */}
                          <Stack.Screen name="configApp/profile_admin" />
                          <Stack.Screen name="configApp/news-register" />
                          <Stack.Screen name="configApp/transactions" />
                          <Stack.Screen name="configApp/start-day" />
                          <Stack.Screen name="configApp/users" />
                          <Stack.Screen name="configApp/reports" />

                          {/* Vistas */}
                          <Stack.Screen name="views/register-transaction" />
                          <Stack.Screen name="views/daily-history" />
                          <Stack.Screen name="views/open-register" />
                        </Stack>
                      </View>

                      {/* FOOTER */}
                      {!isAuthRoute && (
                        <View style={styles.footer}>
                          <Footer />
                        </View>
                      )}
                    </View>
                  </DarkModeProvider>
                </CashRegisterProvider>
              </ProductProvider>
            </TransactionProvider>
          </CajaProvider>
        </AuthProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#f0f0f0",
  },
  content: {
    flex: 1, // El contenido crece y permite scroll en las pantallas internas
  },
  footer: {
    backgroundColor: "#f0f0f0",
  },
});
