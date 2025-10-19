import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { DataTable, Button, Dialog, Portal, Text } from "react-native-paper";
import { Svg, Path } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";

const DailyHistoryView: React.FC = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState([
    { id: 1, type: "Compra", metal_type: "Oro", grams: 10, price_per_gram: 250, total_pen: 2500, total_usd: 650 },
    { id: 2, type: "Venta", metal_type: "Plata", grams: 50, price_per_gram: 5, total_pen: 250, total_usd: 65 },
    { id: 3, type: "Compra", metal_type: "Oro", grams: 5, price_per_gram: 255, total_pen: 1275, total_usd: 331 },
    { id: 4, type: "Venta", metal_type: "Platino", grams: 2, price_per_gram: 320, total_pen: 640, total_usd: 166 },
    { id: 5, type: "Compra", metal_type: "Plata", grams: 100, price_per_gram: 4.8, total_pen: 480, total_usd: 124 },
  ]);

  const [page, setPage] = useState(0);
  const itemsPerPage = 5;

  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);

  const [deleteVisible, setDeleteVisible] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<any>(null);

  const handleDelete = (id: number) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setDeleteVisible(false);
  };

  const IconEye = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5C7 5 2.73 8.11 1 12c1.73 3.89 6 7 11 7s9.27-3.11 11-7c-1.73-3.89-6-7-11-7zm0 11a4 4 0 110-8 4 4 0 010 8z"
        fill="#2563eb"
      />
    </Svg>
  );

  const IconTrash = () => (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 3V4H4V6H5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V6H20V4H15V3H9ZM7 6H17V19H7V6Z"
        fill="#dc2626"
      />
    </Svg>
  );

  return (
    <LinearGradient colors={["#1e3a8a", "#2563eb"]} style={styles.gradientContainer}>
      <View style={styles.container}>
        
        {/* Botón agregar transacción */}
        <Button
          mode="contained"
          onPress={() => navigation.navigate("AgregarTransaccion")}
          style={styles.addButton}
          labelStyle={{ color: "#000", fontWeight: "bold" }}
          buttonColor="yellow"
        >
          Agregar Transacción
        </Button>

        <DataTable>
          {/* Cabecera mejorada */}
          <DataTable.Header style={styles.header}>
            <DataTable.Title textStyle={styles.headerText}>Tipo</DataTable.Title>
            <DataTable.Title textStyle={styles.headerText}>Metal</DataTable.Title>
            <DataTable.Title numeric textStyle={styles.headerText} style={styles.qtyCell}>Gr.</DataTable.Title>
            <DataTable.Title textStyle={styles.headerText} style={styles.actionCell}>Acc.</DataTable.Title>
          </DataTable.Header>

          {transactions
            .slice(page * itemsPerPage, (page + 1) * itemsPerPage)
            .map((item) => (
              <DataTable.Row key={item.id} style={styles.row}>
                <DataTable.Cell textStyle={styles.cellText}>{item.type}</DataTable.Cell>
                <DataTable.Cell textStyle={styles.cellText}>{item.metal_type}</DataTable.Cell>
                <DataTable.Cell numeric textStyle={styles.cellText} style={styles.qtyCell}>
                  {item.grams}
                </DataTable.Cell>
                <DataTable.Cell style={styles.actionCell}>
                  <TouchableOpacity onPress={() => { setSelectedTransaction(item); setDetailVisible(true); }}>
                    <IconEye />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => { setTransactionToDelete(item); setDeleteVisible(true); }}>
                    <IconTrash />
                  </TouchableOpacity>
                </DataTable.Cell>
              </DataTable.Row>
            ))}

          <DataTable.Pagination
            page={page}
            numberOfPages={Math.ceil(transactions.length / itemsPerPage)}
            onPageChange={(p) => setPage(p)}
            label={`${page * itemsPerPage + 1}-${Math.min((page + 1) * itemsPerPage, transactions.length)} de ${transactions.length}`}
          />
        </DataTable>

        {/* Modal Detalle */}
        <Portal>
          <Dialog visible={detailVisible} onDismiss={() => setDetailVisible(false)}>
            <Dialog.Title>Detalle de Transacción</Dialog.Title>
            <Dialog.Content>
              {selectedTransaction && (
                <>
                  <Text>Tipo: {selectedTransaction.type}</Text>
                  <Text>Metal: {selectedTransaction.metal_type}</Text>
                  <Text>Gramos: {selectedTransaction.grams}</Text>
                  <Text>Precio x gr: S/{selectedTransaction.price_per_gram}</Text>
                  <Text>Total PEN: S/{selectedTransaction.total_pen}</Text>
                  <Text>Total USD: ${selectedTransaction.total_usd}</Text>
                </>
              )}
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setDetailVisible(false)}>Cerrar</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        {/* Modal Confirmar Eliminación */}
        <Portal>
          <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
            <Dialog.Title>Confirmar Eliminación</Dialog.Title>
            <Dialog.Content>
              <Text>
                ¿Seguro que deseas eliminar la transacción de{" "}
                {transactionToDelete?.metal_type} ({transactionToDelete?.type})?
              </Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setDeleteVisible(false)}>Cancelar</Button>
              <Button textColor="#dc2626" onPress={() => handleDelete(transactionToDelete.id)}>
                Eliminar
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </View>
    </LinearGradient>
  );
};

export default DailyHistoryView;

const styles = StyleSheet.create({
  gradientContainer: {
    flex: 1,
  },
  container: {
    padding: 8,
    flex: 1,
  },
  addButton: {
    marginBottom: 12,
    borderRadius: 6,
  },
  header: {
    backgroundColor: "rgba(0,0,0,0.2)",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    height: 44,
    alignItems: "center",
  },
  headerText: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#fff",
    textTransform: "uppercase",
  },
  cellText: {
    fontSize: 12,
  },
  qtyCell: {
    paddingHorizontal: 8,
  },
  actionCell: {
    flexDirection: "row",
    gap: 6,
    justifyContent: "flex-start",
    paddingHorizontal: 12,
  },
  row: {
    height: 42,
  },
});
