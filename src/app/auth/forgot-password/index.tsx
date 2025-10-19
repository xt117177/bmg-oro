import React, { useState } from "react";
import { View, TextInput, Text, Alert, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function ForgotPasswordScreen(): JSX.Element {
  const [correo, setCorreo] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const validarCorreo = (valor: string) => {
    if (!valor) {
      setError("El correo es obligatorio");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      setError("Formato de correo inválido");
      return false;
    }
    setError(null);
    return true;
  };

  const manejarRecuperacionContrasena = async (): Promise<void> => {
    if (!validarCorreo(correo)) return;

    try {
      Alert.alert("Éxito", `Se ha enviado un enlace de recuperación a ${correo}.`);
      router.push("/auth/login");
    } catch (error) {
      console.error("Error al enviar el correo de recuperación:", error);
      Alert.alert("Error", "Hubo un problema al enviar el correo de recuperación.");
    }
  };

  const getBorderColor = () => {
    if (!correo) return "#ccc";
    return error ? "red" : "#1E90FF";
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Recuperar contraseña</Text>

      <TextInput
        style={[estilos.entrada, { borderColor: getBorderColor() }]}
        placeholder="Ingresa tu correo electrónico"
        value={correo}
        onChangeText={(texto) => {
          setCorreo(texto);
          validarCorreo(texto);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#5A7FA0"
      />

      {error && <Text style={estilos.error}>{error}</Text>}

      {/* Botón personalizado con borde redondo */}
      <TouchableOpacity style={estilos.boton} onPress={manejarRecuperacionContrasena}>
        <Text style={estilos.textoBoton}>Enviar correo de recuperación</Text>
      </TouchableOpacity>

      <Text style={estilos.enlace} onPress={() => router.push("/auth/login")}>
        Volver al inicio de sesión
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#E0F0FF", // Fondo azul claro
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#003366", // Azul oscuro
  },
  entrada: {
    height: 50,
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#F0F8FF",
    color: "#003366",
    marginBottom: 5,
  },
  error: {
    color: "red",
    fontSize: 12,
    marginBottom: 10,
  },
  boton: {
    backgroundColor: "#1E90FF",
    paddingVertical: 14,
    borderRadius: 9999, // borde completamente redondo
    alignItems: "center",
    marginTop: 10,
  },
  textoBoton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  enlace: {
    textAlign: "center",
    color: "#1E90FF",
    marginTop: 20,
    fontSize: 16,
  },
});
