import React, { useState, useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { DataTable, Button, Portal, Dialog, TextInput, Text } from "react-native-paper";

export default function UsersScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const itemsPerPage = 5;

  // Estados modales
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [editVisible, setEditVisible] = useState(false);
  const [editUser, setEditUser] = useState({ id: null, name: "", email: "" });
  const [addVisible, setAddVisible] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "" });

  // Simulación de fetch inicial
  useEffect(() => {
    setTimeout(() => {
      setUsers([
        { id: 1, name: "Ricardo Lara", email: "ricardo@example.com" },
        { id: 2, name: "María López", email: "maria@example.com" },
        { id: 3, name: "Carlos Gómez", email: "carlos@example.com" },
        { id: 4, name: "Ana Torres", email: "ana@example.com" },
        { id: 5, name: "Luis Fernández", email: "luis@example.com" },
        { id: 6, name: "Sofía Morales", email: "sofia@example.com" },
      ]);
      setLoading(false);
    }, 800);
  }, []);

  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setDeleteVisible(false);
  };

  const handleEditSave = () => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editUser.id ? { ...u, name: editUser.name, email: editUser.email } : u
      )
    );
    setEditVisible(false);
  };

  const handleAddUser = () => {
    if (!newUser.name.trim() || !newUser.email.trim()) return;
    const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    setUsers((prev) => [...prev, { id, ...newUser }]);
    setNewUser({ name: "", email: "" });
    setAddVisible(false);
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 20 }} />;

  return (
    <View style={{ flex: 1, padding: 10, backgroundColor: "#2563eb" }}>
      <Button
        icon="plus"
        mode="contained"
        buttonColor="#1e40af"
        textColor="#facc15"
        onPress={() => setAddVisible(true)}
        style={{ marginBottom: 10 }}
      >
        Agregar Usuario
      </Button>

      <DataTable>
        <DataTable.Header>
          <DataTable.Title textStyle={{ color: "#facc15" }}>Nombre</DataTable.Title>
          <DataTable.Title textStyle={{ color: "#facc15" }}>Email</DataTable.Title>
          <DataTable.Title textStyle={{ color: "#facc15" }}>Acciones</DataTable.Title>
        </DataTable.Header>

        {users
          .slice(page * itemsPerPage, (page + 1) * itemsPerPage)
          .map((u) => (
            <DataTable.Row key={u.id}>
              <DataTable.Cell textStyle={{ color: "#facc15" }}>{u.name}</DataTable.Cell>
              <DataTable.Cell textStyle={{ color: "#facc15" }}>{u.email}</DataTable.Cell>
              <DataTable.Cell style={{ flexDirection: "row" }}>
                <Button
                  icon="pencil"
                  compact
                  textColor="#facc15"
                  onPress={() => {
                    setEditUser(u);
                    setEditVisible(true);
                  }}
                />
                <Button
                  icon="delete"
                  compact
                  textColor="#f87171"
                  onPress={() => {
                    setUserToDelete(u);
                    setDeleteVisible(true);
                  }}
                />
              </DataTable.Cell>
            </DataTable.Row>
          ))}

        <DataTable.Pagination
          page={page}
          numberOfPages={Math.ceil(users.length / itemsPerPage)}
          onPageChange={(p) => setPage(p)}
          label={`${page * itemsPerPage + 1}-${Math.min(
            (page + 1) * itemsPerPage,
            users.length
          )} de ${users.length}`}
          style={{ backgroundColor: "#1e40af" }}
          labelStyle={{ color: "#facc15" }}
        />
      </DataTable>

      {/* Modal Confirmar Eliminación */}
      <Portal>
        <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
          <Dialog.Title style={{ color: "#2563eb" }}>Confirmar eliminación</Dialog.Title>
          <Dialog.Content>
            <Text>¿Seguro que deseas eliminar a {userToDelete?.name}?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteVisible(false)}>Cancelar</Button>
            <Button textColor="#dc2626" onPress={() => handleDelete(userToDelete.id)}>
              Eliminar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal Editar Usuario */}
      <Portal>
        <Dialog visible={editVisible} onDismiss={() => setEditVisible(false)}>
          <Dialog.Title style={{ color: "#2563eb" }}>Editar Usuario</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nombre"
              value={editUser.name}
              onChangeText={(text) => setEditUser({ ...editUser, name: text })}
              style={{ marginBottom: 10 }}
            />
            <TextInput
              label="Email"
              value={editUser.email}
              onChangeText={(text) => setEditUser({ ...editUser, email: text })}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditVisible(false)}>Cancelar</Button>
            <Button textColor="#2563eb" onPress={handleEditSave}>
              Guardar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Modal Agregar Usuario */}
      <Portal>
        <Dialog visible={addVisible} onDismiss={() => setAddVisible(false)}>
          <Dialog.Title style={{ color: "#2563eb" }}>Agregar Usuario</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nombre"
              value={newUser.name}
              onChangeText={(text) => setNewUser({ ...newUser, name: text })}
              style={{ marginBottom: 10 }}
            />
            <TextInput
              label="Email"
              value={newUser.email}
              onChangeText={(text) => setNewUser({ ...newUser, email: text })}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setAddVisible(false)}>Cancelar</Button>
            <Button textColor="#2563eb" onPress={handleAddUser}>
              Agregar
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

