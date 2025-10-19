import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import InputField from "../app/components/InputField";
import BrandCarousel from "../app/components/BrandCarousel";
import { calcularValores, ValoresEntrada } from "../utils/calculadora";
import { formatNumber } from "../utils/format";
import { useDarkMode } from "../context/DarkModeContext";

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

  const imprimirRecibo = async () => {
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
          <p>⚖️ Gramos: ${formatNumber(Number(inputs.grams))} g</p>
          <hr/>
          <p>🧾 Total USD: $${formatNumber(totalUSD)}</p>
          <p>💳 Total PEN: S/ ${formatNumber(totalPEN)}</p>
        </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        alert("Compartir no está disponible.");
      }
    } catch (err) {
      Alert.alert("Error", "No se pudo imprimir.");
    }
  };

  const copiarRecibo = () => {
    const text = `
📟 bmg-oro
📍 Av Rafael Escardó 1143, San Miguel
📞 912 184 269

💲 Precio x gr (USD): ${formatNumber(pricePerGramUSD)}
💰 Precio x gr (PEN): ${formatNumber(pricePerGramPEN)}
⚖️ Gramos: ${formatNumber(Number(inputs.grams))} g

🧾 Total USD: $${formatNumber(totalUSD)}
💳 Total PEN: S/ ${formatNumber(totalPEN)}
    `.trim();

    Clipboard.setStringAsync(text)
      .then(() => Alert.alert("Copiado", "Recibo copiado al portapapeles."))
      .catch(() => Alert.alert("Error", "No se pudo copiar el recibo."));
  };

  const data = [
    { type: "title" },
    { type: "carousel" },
    { type: "inputs" },
    ...(valido ? [{ type: "results" }] : []),
    { type: "buttons" },
    ...(isScanning ? [{ type: "loading" }] : []),
  ];

  return (
    <LinearGradient
      colors={darkMode ? ["#0a1a2f", "#1e3c72"] : ["#1e3a8a", "#2563eb"]}
      style={{ flex: 1 }}
    >
      <FlatList
        data={data}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          paddingBottom: 120,
        }}
        renderItem={({ item }) => {
          switch (item.type) {
            case "title":
              return <Text style={styles.title}>💰 Calculadora de Oro</Text>;
            case "carousel":
              return <BrandCarousel />;
            case "inputs":
              return (
                <View style={styles.card}>
                  {[
                    ["pricePerOz", "Precio Onza", "Ej: 1980.45"],
                    ["exchangeRate", "Tipo Cambio USD", "Ej: 3.75"],
                    ["purity", "Ley", "Ej: 0.75"],
                    ["discountPercentage", "Descuento %", "Ej: 5"],
                    ["grams", "Gramos", "Ej: 10"],
                  ].map(([key, label, placeholder]) => (
                    <InputField
                      key={key}
                      label={label}
                      value={inputs[key as keyof ValoresEntrada]}
                      setValue={(v) => setValue(key as keyof ValoresEntrada, v)}
                      placeholder={placeholder}
                      darkMode={darkMode}
                    />
                  ))}
                </View>
              );
            case "results":
              return (
                <View style={[styles.card, styles.resultCard]}>
                  <Text style={styles.resultLabel}>💲 Precio por gramo (USD)</Text>
                  <Text style={styles.resultValue}>
                    {formatNumber(pricePerGramUSD)}
                  </Text>
                  <Text style={styles.resultLabel}>🇵🇪 Precio por gramo (PEN)</Text>
                  <Text style={styles.resultValue}>
                    {formatNumber(pricePerGramPEN)}
                  </Text>
                  {Number(inputs.grams) > 0 && (
                    <>
                      <Text style={styles.resultLabel}>🧾 Total PEN</Text>
                      <Text style={styles.resultValue}>
                        {formatNumber(totalPEN)}
                      </Text>
                    </>
                  )}
                </View>
              );
            case "buttons":
              return (
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: "#004080" }]}
                    onPress={clearAll}
                  >
                    <Text style={styles.buttonText}>Limpiar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: "#FFD700" }]}
                    onPress={() => setShowModal(true)}
                  >
                    <Text style={[styles.buttonText, { color: "#000" }]}>
                      Ver Recibo
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            case "loading":
              return (
                <View style={styles.scanContainer}>
                  <ActivityIndicator size="large" color="#FFD700" />
                  <Text style={styles.scanText}>Escaneando impresora...</Text>
                </View>
              );
            default:
              return null;
          }
        }}
      />

      <Modal
        visible={showModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: darkMode ? "#1c2b3a" : "#ffffff" },
            ]}
          >
            <Text style={styles.modalTitle}>Recibo</Text>
            <Text style={styles.modalText}>bmg-oro</Text>
            <Text style={styles.modalText}>
              Av Rafael Escardó 1143, San Miguel
            </Text>
            <Text style={styles.modalText}>Número de Contacto: 912 184 269</Text>
            <Text style={styles.modalText}>
              Precio x gr (USD): {formatNumber(pricePerGramUSD)}
            </Text>
            <Text style={styles.modalText}>
              Precio x gr (PEN): {formatNumber(pricePerGramPEN)}
            </Text>
            <Text style={styles.modalText}>
              Gramos: {formatNumber(Number(inputs.grams))} g
            </Text>
            <Text style={styles.modalText}>
              Total USD: {formatNumber(totalUSD)}
            </Text>
            <Text style={styles.modalText}>
              Total PEN: {formatNumber(totalPEN)}
            </Text>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#004080" }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.buttonText}>Cerrar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#83a4d4" }]}
                onPress={imprimirRecibo}
              >
                <Text style={[styles.buttonText, { color: "#000" }]}>Imprimir</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#FFD700" }]}
                onPress={copiarRecibo}
              >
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
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFD700",
  },
  card: {
    backgroundColor: "#074bb5",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  resultCard: {
    backgroundColor: "#f0faff",
    borderColor: "#004080",
  },
  resultLabel: {
    fontSize: 14,
    color: "#004080",
    marginTop: 8,
  },
  resultValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#004080",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  scanContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  scanText: {
    marginTop: 8,
    color: "#004080",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    width: "90%",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
    color: "#004080",
  },
  modalText: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#004080",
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
