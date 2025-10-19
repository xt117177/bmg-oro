import React from "react";
import { View, Text, TextInput, TextStyle } from "react-native";

type Props = {
  label: string;
  value: string;
  setValue: (val: string) => void;
  placeholder: string;
  darkMode: boolean;
  labelStyle?: TextStyle; // 💡 opcional para personalizar el estilo del label
};

export default function InputField({
  label,
  value,
  setValue,
  placeholder,
  darkMode,
  labelStyle,
}: Props) {
  return (
    <View style={{ marginBottom: 12 }}>
      {/* 🔹 Label en blanco */}
      <Text
        style={[
          { color: "#fff", marginBottom: 4, fontWeight: "bold" },
          labelStyle,
        ]}
      >
        {label}
      </Text>

      {/* 🔹 Input con fondo negro y texto verde */}
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder={placeholder}
        keyboardType="numeric"
        placeholderTextColor="#555" // gris oscuro
        style={{
          backgroundColor: "#000", // fondo negro fijo
          color: "#0f0", // texto verde
          padding: 8,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: "#0f0", // borde verde opcional
          fontSize: 16,
        }}
      />
    </View>
  );
}
