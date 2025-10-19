import React, { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View, TextInput, Text, TouchableOpacity } from "react-native";
import { useAuth } from "../../../context/AuthProvider";

export default function LoginScreen(): JSX.Element {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [errores, setErrores] = useState<{ correo?: string; contrasena?: string }>({});
  const router = useRouter();
  const { login } = useAuth();

  const { selectedCountry } = useLocalSearchParams<{ selectedCountry?: string }>();

  const validarCampos = (): boolean => {
    let valid = true;
    let nuevosErrores: typeof errores = {};

    if (!correo.trim()) {
      nuevosErrores.correo = "El correo es obligatorio";
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      nuevosErrores.correo = "Formato de correo inválido";
      valid = false;
    }

    if (!contrasena.trim()) {
      nuevosErrores.contrasena = "La contraseña es obligatoria";
      valid = false;
    } else if (contrasena.length < 6) {
      nuevosErrores.contrasena = "Mínimo 6 caracteres";
      valid = false;
    }

    setErrores(nuevosErrores);
    return valid;
  };

  const manejarInicioSesion = async (): Promise<void> => {
    if (!validarCampos()) return;
    try {
      // await login(correo, contrasena);
      router.push("/views/register-transaction");
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
    }
  };

  const getBorderColor = (campo: "correo" | "contrasena", valor: string) => {
    if (!valor) return "#ccc";
    return errores[campo] ? "red" : "#1E90FF";
  };

  return (
    <View className="flex-1 justify-center p-5 bg-blue-100">
      <Text className="text-3xl font-bold text-center mb-9 text-blue-700">
        bmgoro cookies
      </Text>

      {/* Campo correo */}
      <TextInput
        style={{
          height: 48,
          borderWidth: 2,
          borderColor: getBorderColor("correo", correo),
          paddingHorizontal: 12,
          borderRadius: 8,
          backgroundColor: "#F5F5F5",
          color: "#1E293B",
          marginBottom: 4,
        }}
        placeholder="Correo electrónico"
        placeholderTextColor="#9CA3AF"
        value={correo}
        onChangeText={setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {errores.correo && (
        <Text style={{ color: "red", fontSize: 12, marginBottom: 8 }}>
          {errores.correo}
        </Text>
      )}

      {/* Campo contraseña */}
      <TextInput
        style={{
          height: 48,
          borderWidth: 2,
          borderColor: getBorderColor("contrasena", contrasena),
          paddingHorizontal: 12,
          borderRadius: 8,
          backgroundColor: "#F5F5F5",
          color: "#1E293B",
          marginBottom: 4,
        }}
        placeholder="Contraseña"
        placeholderTextColor="#9CA3AF"
        value={contrasena}
        onChangeText={setContrasena}
        secureTextEntry
      />
      {errores.contrasena && (
        <Text style={{ color: "red", fontSize: 12, marginBottom: 8 }}>
          {errores.contrasena}
        </Text>
      )}

      {/* Botón estilizado */}
      <TouchableOpacity
        onPress={manejarInicioSesion}
        style={{
          backgroundColor: "#1E90FF",
          paddingVertical: 14,
          borderRadius: 9999, // full border redondeado
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold", fontSize: 16 }}>
          Iniciar sesión
        </Text>
      </TouchableOpacity>

      {selectedCountry && (
        <Text className="text-center mt-2 text-blue-700 font-medium">
          País seleccionado: {selectedCountry}
        </Text>
      )}

      <View className="mt-5">
        <Text
          className="text-center text-blue-600 underline"
          onPress={() => router.push("/auth/forgot-password")}
        >
          ¿Olvidaste tu contraseña?
        </Text>
        <Text
          className="text-center text-blue-600 underline mt-2"
          onPress={() => router.push("/auth/signup")}
        >
          ¿No tienes cuenta? Regístrate
        </Text>
      </View>
    </View>
  );
}
