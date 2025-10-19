import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  ScrollView,
  TextInput,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import InputField from "../../components/InputField";
import { calcularValores, ValoresEntrada } from "../../../utils/calculadora";
import { formatNumber } from "../../../utils/format";
import { useDarkMode } from "../../../context/DarkModeContext";

// 🔹 Noticias ticker con reinicio automático
const NewsTicker = ({ items }: { items: string[] }) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [contentWidth, setContentWidth] = useState(0);
  const offsetRef = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const interval = setInterval(() => {
      if (!isMounted || !scrollViewRef.current || contentWidth === 0) return;

      offsetRef.current += 2;
      if (offsetRef.current >= contentWidth / 2) {
        offsetRef.current = 0;
      }
      scrollViewRef.current.scrollTo({
        x: offsetRef.current,
        animated: false,
      });
    }, 40);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [contentWidth]);

  return (
    <View
      style={styles.tickerContainer}
      onLayout={(e) => setContentWidth(e.nativeEvent.layout.width)}
    >
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        onContentSizeChange={(w) => setContentWidth(w)}
      >
        {[...items, ...items].map((text, index) => (
          <Text key={index} style={styles.tickerText}>
            {text}   •••
          </Text>
        ))}
      </ScrollView>
    </View>
  );
};

export default function RegisterTransactionScreen(): JSX.Element {
  const { darkMode } = useDarkMode();
  const [inputs, setInputs] = useState<ValoresEntrada>({
    clientName: "",
    pricePerOz: "",
    exchangeRate: "",
    purity: "",
    grams: "",
    discountPercentage: "",
    tipoVenta: "0",
  });
  const [showModal, setShowModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // 🔹 Estado para la moneda
  const [moneda, setMoneda] = useState<"PEN" | "BOB">("PEN");

  // 🔹 Tasa de cambio PEN → BOB
  const tipoCambioBOB = 0.73; // ajusta según necesidad

  const setValue = (
    key: keyof ValoresEntrada | "clientName" | "tipoVenta",
    value: string
  ) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const { pricePerGramUSD, pricePerGramPEN, totalUSD, totalPEN, valido } =
    calcularValores(inputs);

  const clearAll = () => {
    setInputs({
      clientName: "",
      pricePerOz: "",
      exchangeRate: "",
      purity: "",
      grams: "",
      discountPercentage: "",
      tipoVenta: "0",
    });
  };

  const imprimirRecibo = async () => {
    try {
      const hora = new Date().toLocaleString();
      const totalMoneda =
        moneda === "PEN" ? totalPEN : totalPEN * tipoCambioBOB;
      const precioGramo =
        moneda === "PEN" ? pricePerGramPEN : pricePerGramPEN * tipoCambioBOB;

      const htmlContent = `
        <html>
        <body style="font-family: monospace; padding: 8px; border:1px dashed #000;">
          <h3 style="text-align:center;">-------Recibo Calculado--------</h3>
          <p style="text-align:center;"> Empresa XYZ S.A.C.</p>
          ${
            inputs.clientName
              ? `<p style="text-align:center;"> Cliente: ${inputs.clientName}</p>`
              : ""
          }
          <p style="text-align:center;"> ${hora}</p>
          <hr style="border-top:1px dashed #000"/>
          
          ${
            inputs.tipoVenta === "1"
              ? `
                <p> Detalle:</p>
                <p>Onza: ${inputs.pricePerOz}</p>
                <p>Tipo Cambio: ${inputs.exchangeRate}</p>
                <p>Ley: ${inputs.purity}</p>
                <p>Descuento: ${inputs.discountPercentage}%</p>
                <p>Gramos: ${inputs.grams}</p>
                <hr style="border-top:1px dashed #000"/>
              `
              : ""
          }

          <p> Precio x gr (${moneda}): ${formatNumber(precioGramo)}</p>
          <p> Gramos: ${formatNumber(Number(inputs.grams))} g</p>
          <hr style="border-top:1px dashed #000"/>
          <p> Total (${moneda}): ${formatNumber(totalMoneda)}</p>

          <hr style="border-top:1px dashed #000"/>
          <p style="text-align:center;">Gracias por su compra</p>
          <p style="text-align:center;">Este comprobante no es valido para efectos fiscales</p>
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
    const hora = new Date().toLocaleString();
    const totalMoneda =
      moneda === "PEN" ? totalPEN : totalPEN * tipoCambioBOB;
    const precioGramo =
      moneda === "PEN" ? pricePerGramPEN : pricePerGramPEN * tipoCambioBOB;

    const text = `
-------Recibo Calculado--------
 Empresa XYZ S.A.C.
${inputs.clientName ? ` Cliente: ${inputs.clientName}` : ""}
 ${hora}
---------------------------

${
  inputs.tipoVenta === "1"
    ? ` Detalle:
Onza: ${inputs.pricePerOz}
Tipo Cambio: ${inputs.exchangeRate}
Ley: ${inputs.purity}
Descuento: ${inputs.discountPercentage}%
Gramos: ${inputs.grams}
---------------------------`
    : ""
}

 Precio x gr (${moneda}): ${formatNumber(precioGramo)}
 Gramos: ${formatNumber(Number(inputs.grams))} g
---------------------------
 Total (${moneda}): ${formatNumber(totalMoneda)}

---------------------------
Gracias por su compra
Este comprobante no es valido para efectos fiscales
    `.trim();

    Clipboard.setStringAsync(text)
      .then(() => Alert.alert("Copiado", "Recibo copiado al portapapeles."))
      .catch(() => Alert.alert("Error", "No se pudo copiar el recibo."));
  };

  const data = [
    { type: "title" },
    { type: "ticker" },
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
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 120 }}
        renderItem={({ item }) => {
          switch (item.type) {
            case "title":
              return <Text style={styles.title}>💰 Calculadora de Oro</Text>;
            case "ticker":
              return (
                <NewsTicker
                  items={[
                    "Precio del oro sube un 2% esta semana",
                    "El dólar estable en Perú",
                    "Nueva normativa para empresas exportadoras",
                  ]}
                />
              );
            case "inputs":
              return (
                <View style={styles.card}>
                  {/* Cliente */}
                  <View style={{ marginBottom: 12 }}>
                    <Text style={styles.inputLabel}>Cliente/Empresa</Text>
                    <TextInput
                      value={inputs.clientName}
                      onChangeText={(v) => setValue("clientName", v)}
                      placeholder="Nombre del cliente o empresa"
                      placeholderTextColor="#0f0"
                      keyboardType="default"
                      autoCapitalize="words"
                      style={styles.textInput}
                    />
                  </View>

                  {/* Selector Venta */}
                  <View style={styles.selectorRow}>
                    {["0", "1"].map((val) => (
                      <TouchableOpacity
                        key={val}
                        style={[
                          styles.selectorButton,
                          inputs.tipoVenta === val && styles.selectorActive,
                        ]}
                        onPress={() => setValue("tipoVenta", val)}
                      >
                        <Text
                          style={[
                            styles.selectorText,
                            inputs.tipoVenta === val && styles.selectorTextActive,
                          ]}
                        >
                          {val === "0" ? "Venta Regular" : "Venta Empresa"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Selector Moneda */}
                  <View style={styles.monedaSelectorRow}>
                    {["PEN", "BOB"].map((val) => (
                      <TouchableOpacity
                        key={val}
                        style={[
                          styles.monedaButton,
                          moneda === val && styles.monedaActive,
                        ]}
                        onPress={() => setMoneda(val as "PEN" | "BOB")}
                      >
                        <Text
                          style={[
                            styles.monedaText,
                            moneda === val && styles.monedaTextActive,
                          ]}
                        >
                          {val === "PEN" ? "Soles (PEN)" : "Bolivianos (BOB)"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Inputs */}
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
                      setValue={(v) =>
                        setValue(key as keyof ValoresEntrada, v)
                      }
                      placeholder={placeholder}
                      darkMode={darkMode}
                    />
                  ))}
                </View>
              );
            case "results":
              const totalMoneda =
                moneda === "PEN" ? totalPEN : totalPEN * tipoCambioBOB;
              const precioGramo =
                moneda === "PEN" ? pricePerGramPEN : pricePerGramPEN * tipoCambioBOB;

              return (
                <View style={[styles.card, styles.resultCard]}>
                  <Text style={styles.resultLabel}>
                    💲 Precio por gramo ({moneda})
                  </Text>
                  <Text style={styles.resultValue}>{formatNumber(precioGramo)}</Text>

                  {Number(inputs.grams) > 0 && (
                    <>
                      <Text style={styles.resultLabel}>🧾 Total ({moneda})</Text>
                      <Text style={styles.resultValue}>{formatNumber(totalMoneda)}</Text>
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

      {/* Modal Recibo */}
      <Modal
        visible={showModal}
        animationType="fade"
        transparent
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.ticketBox}>
            <Text style={styles.ticketTitle}>Recibo Calculado</Text>
            <View style={styles.ticketDivider} />

            {inputs.clientName ? (
              <Text style={styles.ticketText}>👤 {inputs.clientName}</Text>
            ) : null}
            <Text style={styles.ticketText}>
              Tipo Venta: {inputs.tipoVenta === "0" ? "Regular" : "Empresa"}
            </Text>
            <Text style={styles.ticketText}>Moneda: {moneda}</Text>
            <View style={styles.ticketDivider} />

            <Text style={styles.ticketText}>
              💲 x gr:{" "}
              {moneda === "PEN"
                ? formatNumber(pricePerGramPEN)
                : formatNumber(pricePerGramPEN * tipoCambioBOB)}
            </Text>
            <Text style={styles.ticketText}>
              ⚖️ Gramos: {formatNumber(Number(inputs.grams))} g
            </Text>
            <View style={styles.ticketDivider} />

            <Text style={styles.ticketText}>
              🧾 Total:{" "}
              {moneda === "PEN"
                ? formatNumber(totalPEN)
                : formatNumber(totalPEN * tipoCambioBOB)}
            </Text>

            {inputs.tipoVenta === "1" && (
              <>
                <View style={styles.ticketDivider} />
                <Text style={styles.ticketText}>📋 Detalle:</Text>
                <Text style={styles.ticketText}>Onza: {inputs.pricePerOz}</Text>
                <Text style={styles.ticketText}>
                  Tipo Cambio: {inputs.exchangeRate}
                </Text>
                <Text style={styles.ticketText}>Ley: {inputs.purity}</Text>
                <Text style={styles.ticketText}>
                  Descuento: {inputs.discountPercentage}
                </Text>
                <Text style={styles.ticketText}>Gramos: {inputs.grams}</Text>
              </>
            )}

            <View style={styles.ticketDivider} />
            <Text style={styles.ticketFooter}>Gracias por su compra</Text>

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
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", color: "#ffffff" },
  card: {
    backgroundColor: "#000033",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 2,
    borderColor: "#FFD700",
  },

  inputLabel: { color: "#ffffff", fontWeight: "bold", marginBottom: 4 },
  textInput: {
    backgroundColor: "#000",
    color: "#0f0",
    borderWidth: 1,
    borderColor: "#0f0",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
  },

  selectorRow: { flexDirection: "row", gap: 8, marginVertical: 8 },
  selectorButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#FFD700",
    borderRadius: 8,
    alignItems: "center",
  },
  selectorActive: { backgroundColor: "#FFD700" },
  selectorText: { color: "#FFD700", fontWeight: "bold" },
  selectorTextActive: { color: "#000" },

  resultCard: { backgroundColor: "#f0faff", borderColor: "#004080" },
  resultLabel: { fontSize: 14, color: "#004080", marginTop: 8 },
  resultValue: { fontSize: 18, fontWeight: "bold", color: "#004080" },

  buttonRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  button: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold" },

  scanContainer: { alignItems: "center", marginTop: 20 },
  scanText: { marginTop: 8, color: "#004080" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  ticketBox: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#000",
  },
  ticketTitle: { fontSize: 20, fontWeight: "bold", textAlign: "center", marginBottom: 6 },
  ticketText: { fontSize: 14, fontFamily: "monospace", marginVertical: 2, textAlign: "left" },
  ticketDivider: { borderBottomWidth: 1, borderStyle: "dashed", borderColor: "#000", marginVertical: 6 },
  ticketFooter: { textAlign: "center", fontFamily: "monospace", marginTop: 8 },
  modalButtonRow: { flexDirection: "row", justifyContent: "space-around", marginTop: 16, flexWrap: "wrap", gap: 8 },

  tickerContainer: { backgroundColor: "#FFD700", paddingVertical: 6, borderRadius: 8 },
  tickerText: { fontSize: 14, fontWeight: "bold", color: "#000", marginRight: 20 },

  monedaSelectorRow: { flexDirection: "row", gap: 8, marginVertical: 12 },
  monedaButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#FFD700",
    borderRadius: 8,
    alignItems: "center",
  },
  monedaActive: { backgroundColor: "#FFD700" },
  monedaText: { color: "#FFD700", fontWeight: "bold" },
  monedaTextActive: { color: "#000" },
});
