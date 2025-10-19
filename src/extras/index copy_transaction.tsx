import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from "react-native";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";

import InputField from "../../components/InputField";
import BrandCarousel from "../../components/BrandCarousel";
import { calcularValores, ValoresEntrada } from "../../../utils/calculadora";
import { formatNumber } from "../../../utils/format";
import { useDarkMode } from "../../../context/DarkModeContext";

const screenWidth = Dimensions.get("window").width;

export default function RegisterTransactionScreen(): JSX.Element {
  const { darkMode } = useDarkMode();

  const [inputs, setInputs] = useState<ValoresEntrada>({
    pricePerOz: "",
    exchangeRate: "",
    purity: "",
    grams: "",
    discountPercentage: "",
  });

  const [showModal, setShowModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const setValue = (key: keyof ValoresEntrada, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const { pricePerGramUSD, pricePerGramPEN, totalUSD, totalPEN, valido } =
    calcularValores(inputs);

  const clearAll = () => {
    setInputs({
      pricePerOz: "",
      exchangeRate: "",
      purity: "",
      grams: "",
      discountPercentage: "",
    });
  };

  const imprimirRecibo = async ({
    pricePerGramUSD,
    pricePerGramPEN,
    totalUSD,
    totalPEN,
    grams,
  }: {
    pricePerGramUSD: number;
    pricePerGramPEN: number;
    totalUSD: number;
    totalPEN: number;
    grams: number;
  }) => {
    try {
      const htmlContent = `
        <html>
        <body style="font-family:sans-serif;padding:8px;">
          <h2 style="text-align:center;">📟 bmg-oro</h2>
          <p>📍 Av Rafael Escardó 1143, San Miguel</p>
          <p>📞 912 184 269</p>
          <hr/>
          <p>💲 Precio x gr (USD): ${formatNumber(pricePerGramUSD)}</p>
          <p>💰 Precio x gr (PEN): ${formatNumber(pricePerGramPEN)}</p>
          <p>⚖️ Gramos: ${formatNumber(grams)} g</p>
          <hr/>
          <p>🧾 Total USD: $${formatNumber(totalUSD)}</p>
          <p>💳 Total PEN: S/ ${formatNumber(totalPEN)}</p>
          <hr/>
          <p style="text-align:center;">🎉 ¡Gracias por su preferencia!</p>
        </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        alert("Compartir no está disponible en este dispositivo.");
      }
    } catch (err) {
      console.error("Error al imprimir:", err);
      Alert.alert("Error", "No se pudo imprimir.");
    }
  };

  const copiarRecibo = () => {
    const text = `
📟 bmg-oro
📍 Av Rafael Escardó 1143, San Miguel
📞 912 184 269

💲 Precio por gramo (USD): ${formatNumber(pricePerGramUSD)}
💰 Precio por gramo (PEN): ${formatNumber(pricePerGramPEN)}
⚖️ Gramos: ${formatNumber(Number(inputs.grams))} g

🧾 Total USD: $${formatNumber(totalUSD)}
💳 Total PEN: S/ ${formatNumber(totalPEN)}

🎉 ¡Gracias por su preferencia!
    `.trim();

    Clipboard.setStringAsync(text)
      .then(() =>
        Alert.alert("Copiado", "El recibo ha sido copiado al portapapeles.")
      )
      .catch(() => Alert.alert("Error", "No se pudo copiar el recibo."));
  };

  return (
    <LinearGradient
      colors={darkMode ? ["#0a0f1c", "#1a1f2c"] : ["#e0f0ff", "#cce0ff"]}
      style={{ flex: 1 }}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        
        <Text style={styles.title}>Calculadora de Oro</Text>
        <BrandCarousel />

        {/* Zona de Inputs */}
        <View style={[styles.section, { borderColor: "#ffde59" }]}>
          {[
            ["pricePerOz", " Onza", "Ej: 1980.45"],
            ["exchangeRate", "TC USD", "Ej: 3.75"],
            ["purity", "Ley", "Ej: 0.75"],
            ["discountPercentage", "%", "Ej: 5"],
            ["grams", "Gramos", "Ej: 10"],
          ].map(([key, label, placeholder]) => (
            <InputField
              key={key}
              label={label}
              value={inputs[key as keyof ValoresEntrada]}
              setValue={(v) => setValue(key as keyof ValoresEntrada, v)}
              placeholder={placeholder}
              darkMode={darkMode}
              labelStyle={styles.label}
            />
          ))}
        </View>

        {/* Resultados */}
        {valido && (
          <View style={[styles.section, { borderColor: "#4cafef" }]}>
            <Text style={styles.resultText}>💲 Precio por gramo (USD): {formatNumber(pricePerGramUSD)}</Text>
            <Text style={styles.resultText}>🇵🇪 Precio por gramo (PEN): {formatNumber(pricePerGramPEN)}</Text>
            {Number(inputs.grams) > 0 && (
              <Text style={styles.resultText}>🧾 Total en PEN: {formatNumber(totalPEN)}</Text>
            )}
          </View>
        )}

        {/* Botones */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.button, { backgroundColor: "#d9534f" }]} onPress={clearAll}>
            <Text style={styles.buttonText}>Limpiar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, { backgroundColor: "#0056b3" }]} onPress={() => setShowModal(true)}>
            <Text style={styles.buttonText}>Ver Recibo</Text>
          </TouchableOpacity>
        </View>

        {isScanning && (
          <View style={{ marginTop: 20, alignItems: "center" }}>
            <ActivityIndicator size="large" color="#0275d8" />
            <Text style={{ marginTop: 8, color: "#ffde59" }}>Escaneando impresora...</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal Recibo */}
      <Modal visible={showModal} animationType="fade" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: darkMode ? "#1c2b3a" : "#ffffff" }]}>
            <Text style={styles.modalTitle}>Recibo</Text>
            <Text style={styles.modalText}>bmg-oro</Text>
            <Text style={styles.modalText}>Av Rafael Escardó 1143, San Miguel</Text>
            <Text style={styles.modalText}>Número de Contacto: 912 184 269</Text>

            <Text style={styles.modalText}>Precio x gr (USD): {formatNumber(pricePerGramUSD)}</Text>
            <Text style={styles.modalText}>Precio x gr (PEN): {formatNumber(pricePerGramPEN)}</Text>
            <Text style={styles.modalText}>Gramos: {formatNumber(Number(inputs.grams))} g</Text>
            <Text style={styles.modalText}>Total USD: {formatNumber(totalUSD)}</Text>
            <Text style={styles.modalText}>Total PEN: {formatNumber(totalPEN)}</Text>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={[styles.button, { backgroundColor: "#555" }]} onPress={() => setShowModal(false)}>
                <Text style={styles.buttonText}>Cerrar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: "#83a4d4" }]} onPress={() => imprimirRecibo({ pricePerGramUSD, pricePerGramPEN, totalUSD, totalPEN, grams: Number(inputs.grams) || 0 })}>
                <Text style={[styles.buttonText, { color: "#000" }]}>Imprimir</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: "#ffde59" }]} onPress={copiarRecibo}>
                <Text style={[styles.buttonText, { color: "#000" }]}>Copiar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#003366",
    marginBottom: 12,
  },
  section: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  label: {
    color: "#ffde59",
    fontWeight: "600",
  },
  resultText: {
    color: "#ffde59",
    fontWeight: "600",
    marginBottom: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    width: "100%",
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: "#ffde59",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
    color: "#ffde59",
  },
  modalText: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#ffde59",
    textAlign: "center",
  },
  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 16,
    flexWrap: "wrap",
    gap: 8,
  },
});
