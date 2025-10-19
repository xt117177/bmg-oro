import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Alert,
  Dimensions,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import { DataTable, Button, Portal, Dialog } from "react-native-paper";
import { useCaja } from "../../../context/CajaContext";
import { useDarkMode } from "../../../context/DarkModeContext";

const initialLayout = { width: Dimensions.get("window").width };

// 📦 Apertura de Caja
function AperturaCajaView() {
  const { abrirCaja } = useCaja();
  const [oro, setOro] = useState("");
  const [efectivo, setEfectivo] = useState("");
  const { darkMode } = useDarkMode();

  const abrir = () => {
    const oroInicial = parseFloat(oro);
    const efectivoInicial = parseFloat(efectivo);

    if (isNaN(oroInicial) || isNaN(efectivoInicial)) {
      Alert.alert("Error", "Debes ingresar valores válidos.");
      return;
    }

    abrirCaja({
      oroInicial,
      efectivoInicial,
      fecha: new Date().toISOString().split("T")[0],
    });

    Alert.alert(
      "Caja abierta",
      `Inicio con ${oroInicial}g de oro y S/${efectivoInicial}`
    );
    setOro("");
    setEfectivo("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.card}>
          <Text style={styles.title}>📦 Apertura de Caja</Text>

          <Text style={styles.label}>🪙 Oro inicial (g):</Text>
          <TextInput
            keyboardType="numeric"
            value={oro}
            onChangeText={setOro}
            placeholder="0.00"
            placeholderTextColor="gray"
            style={styles.input}
          />

          <Text style={styles.label}>💵 Efectivo inicial (S/):</Text>
          <TextInput
            keyboardType="numeric"
            value={efectivo}
            onChangeText={setEfectivo}
            placeholder="0.00"
            placeholderTextColor="gray"
            style={styles.input}
          />

          <Text onPress={abrir} style={styles.button}>
            Abrir Caja
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// 📊 Historial de Cierres con Detalles
function HistorialCierres() {
  const { darkMode } = useDarkMode();

  const cierres = [
    { fecha: "2025-07-06", oroInicial: 8.5, efectivoInicial: 1200, oroFinal: 12.4, efectivoFinal: 1500 },
    { fecha: "2025-07-05", oroInicial: 7.2, efectivoInicial: 1000, oroFinal: 10.2, efectivoFinal: 1270 },
    { fecha: "2025-07-04", oroInicial: 6.8, efectivoInicial: 900, oroFinal: 9.5, efectivoFinal: 1100 },
    { fecha: "2025-07-03", oroInicial: 5.5, efectivoInicial: 800, oroFinal: 8.3, efectivoFinal: 1000 },
  ];

  const [detalleVisible, setDetalleVisible] = useState(false);
  const [cierreSeleccionado, setCierreSeleccionado] = useState(null);
  const [page, setPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(2);
  const [sortColumn, setSortColumn] = useState("fecha");
  const [sortAsc, setSortAsc] = useState(false);

  const abrirDetalle = (cierre) => {
    setCierreSeleccionado(cierre);
    setDetalleVisible(true);
  };

  const formatNumber = (num) => {
    return num.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const sortedCierres = [...cierres].sort((a, b) => {
    if (sortColumn === "fecha") {
      return sortAsc ? a.fecha.localeCompare(b.fecha) : b.fecha.localeCompare(a.fecha);
    } else {
      return sortAsc ? a[sortColumn] - b[sortColumn] : b[sortColumn] - a[sortColumn];
    }
  });

  const from = page * itemsPerPage;
  const to = Math.min((page + 1) * itemsPerPage, sortedCierres.length);

  const toggleSort = (column) => {
    if (sortColumn === column) {
      setSortAsc(!sortAsc);
    } else {
      setSortColumn(column);
      setSortAsc(true);
    }
  };

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <ScrollView horizontal>
        <DataTable>
          <DataTable.Header style={{ backgroundColor: "rgba(255,255,0,0.1)" }}>
            <DataTable.Title textStyle={stylesHeader.text} onPress={() => toggleSort("fecha")}>
              📅 Fecha {sortColumn === "fecha" ? (sortAsc ? "↑" : "↓") : ""}
            </DataTable.Title>
            <DataTable.Title numeric textStyle={stylesHeader.text} onPress={() => toggleSort("oroInicial")}>
              ⛏ Oro Inicial {sortColumn === "oroInicial" ? (sortAsc ? "↑" : "↓") : ""}
            </DataTable.Title>
            <DataTable.Title numeric textStyle={stylesHeader.text} onPress={() => toggleSort("efectivoInicial")}>
              💵 Efectivo Inicial {sortColumn === "efectivoInicial" ? (sortAsc ? "↑" : "↓") : ""}
            </DataTable.Title>
            <DataTable.Title numeric textStyle={stylesHeader.text} onPress={() => toggleSort("oroFinal")}>
              ⛏ Oro Final {sortColumn === "oroFinal" ? (sortAsc ? "↑" : "↓") : ""}
            </DataTable.Title>
            <DataTable.Title numeric textStyle={stylesHeader.text} onPress={() => toggleSort("efectivoFinal")}>
              💵 Efectivo Final {sortColumn === "efectivoFinal" ? (sortAsc ? "↑" : "↓") : ""}
            </DataTable.Title>
            <DataTable.Title textStyle={stylesHeader.text}>👁 Acciones</DataTable.Title>
          </DataTable.Header>

          {sortedCierres.slice(from, to).map((cierre, index) => (
            <DataTable.Row
              key={index}
              style={{
                backgroundColor: index % 2 === 0 ? "rgba(255,255,255,0.05)" : "transparent",
              }}
            >
              <DataTable.Cell>{cierre.fecha}</DataTable.Cell>
              <DataTable.Cell numeric>{formatNumber(cierre.oroInicial)} g</DataTable.Cell>
              <DataTable.Cell numeric>S/ {formatNumber(cierre.efectivoInicial)}</DataTable.Cell>
              <DataTable.Cell numeric>{formatNumber(cierre.oroFinal)} g</DataTable.Cell>
              <DataTable.Cell numeric>S/ {formatNumber(cierre.efectivoFinal)}</DataTable.Cell>
              <DataTable.Cell>
                <Button
                  icon="eye"
                  compact
                  color={darkMode ? "yellow" : "#0056b3"}
                  onPress={() => abrirDetalle(cierre)}
                />
              </DataTable.Cell>
            </DataTable.Row>
          ))}

          <DataTable.Pagination
            page={page}
            numberOfPages={Math.ceil(sortedCierres.length / itemsPerPage)}
            onPageChange={(p) => setPage(p)}
            label={`${from + 1}-${to} de ${sortedCierres.length}`}
            showFastPaginationControls
            numberOfItemsPerPage={itemsPerPage}
            onItemsPerPageChange={setItemsPerPage}
            selectPageDropdownLabel={"Filas por página"}
          />
        </DataTable>
      </ScrollView>

      {/* Modal Detalles */}
      <Portal>
        <Dialog visible={detalleVisible} onDismiss={() => setDetalleVisible(false)}>
          <Dialog.Title style={{ color: "#2563eb" }}>Detalles del Cierre</Dialog.Title>
          <Dialog.Content>
            {cierreSeleccionado && (
              <>
                <Text>📅 Fecha: {cierreSeleccionado.fecha}</Text>
                <Text>⛏ Oro Inicial: {formatNumber(cierreSeleccionado.oroInicial)} g</Text>
                <Text>💵 Efectivo Inicial: S/ {formatNumber(cierreSeleccionado.efectivoInicial)}</Text>
                <Text>⛏ Oro Final: {formatNumber(cierreSeleccionado.oroFinal)} g</Text>
                <Text>💵 Efectivo Final: S/ {formatNumber(cierreSeleccionado.efectivoFinal)}</Text>
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDetalleVisible(false)}>Cerrar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

// 🌈 Vista Principal con Tabs
export default function CajaView() {
  const { darkMode } = useDarkMode();
  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: "apertura", title: "Apertura" },
    { key: "cierres", title: "Cierres" },
  ]);

  const renderScene = SceneMap({
    apertura: AperturaCajaView,
    cierres: HistorialCierres,
  });

  return (
    <LinearGradient
      colors={darkMode ? ["#0a0f1c", "#1a1f2c"] : ["#0056b3", "#007bff"]}
      style={{ flex: 1 }}
    >
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        onIndexChange={setIndex}
        initialLayout={initialLayout}
        renderTabBar={(props) => (
          <TabBar
            {...props}
            indicatorStyle={{ backgroundColor: "yellow" }}
            style={{ backgroundColor: "transparent" }}
            renderLabel={({ route, focused }) => (
              <Text
                style={{
                  color: "yellow",
                  fontWeight: focused ? "bold" : "normal",
                }}
              >
                {route.title}
              </Text>
            )}
          />
        )}
      />
    </LinearGradient>
  );
}


const stylesHeader = StyleSheet.create({
  text: {
    fontWeight: "bold",
    color: "yellow",
  },
});

const styles = StyleSheet.create({
  contentContainer: {
    padding: 20,
    paddingBottom: 60,
  },
  card: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderWidth: 1,
    borderColor: "yellow",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    color: "yellow",
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  label: {
    color: "yellow",
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: "yellow",
    color: "yellow",
    marginBottom: 16,
    paddingVertical: 4,
  },
  button: {
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: "yellow",
    color: "#000",
    fontWeight: "bold",
    borderRadius: 6,
    textAlign: "center",
  },
});
