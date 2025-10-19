import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";

// Versión para React Native: Noticia de solo texto en un campo.

export default function NewsRegisterScreen({
  initialValue = "",
  onSubmit,
  buttonLabel = "Publicar",
  placeholder = "Escribe aquí la noticia (solo texto)"
}: {
  initialValue?: string;
  onSubmit?: (texto: string) => void;
  buttonLabel?: string;
  placeholder?: string;
}) {
  const [texto, setTexto] = useState(initialValue);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const handleSubmit = async () => {
    setOk(false);
    setError(null);

    const limpio = texto.trim();
    if (!limpio) {
      setError("El campo no puede estar vacío.");
      return;
    }

    try {
      setEnviando(true);
      if (onSubmit) {
        await Promise.resolve(onSubmit(limpio));
      } else {
        await new Promise((res) => setTimeout(res, 500));
      }
      setOk(true);
    } catch (err) {
      setError("No se pudo guardar. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Noticia (solo texto)</Text>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder={placeholder}
          style={styles.textarea}
          multiline
        />
        <Text style={styles.helper}>No se admiten imágenes ni adjuntos.</Text>

        {error && <Text style={styles.error}>{error}</Text>}
        {ok && <Text style={styles.success}>Guardado correctamente.</Text>}

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={enviando}>
          {enviando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{buttonLabel}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9fafb",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 600,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  textarea: {
    minHeight: 120,
    borderColor: "#d1d5db",
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    textAlignVertical: "top",
    marginBottom: 8,
  },
  helper: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 8,
  },
  error: {
    fontSize: 14,
    color: "#dc2626",
    marginBottom: 4,
  },
  success: {
    fontSize: 14,
    color: "#16a34a",
    marginBottom: 4,
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
