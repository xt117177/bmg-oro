import React from "react";
import { Modal, View, Text, TouchableOpacity, Image, StyleSheet } from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function ProfileModal({ visible, onClose }: Props) {
  const nombre = "Ricardo Lara";
  const correo = "juanperez@example.com";
  const genero: "masculino" | "femenino" = "masculino";

  const avatarUrl =
    genero === "masculino"
      ? "https://picsum.photos/seed/male/200"
      : "https://picsum.photos/seed/female/200";

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Foto y datos */}
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          <Text style={styles.name}>{nombre}</Text>
          <Text style={styles.email}>{correo}</Text>

          {/* Stats tipo red social */}
          <View style={styles.statsContainer}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>120</Text>
              <Text style={styles.statLabel}>Publicaciones</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>2.3k</Text>
              <Text style={styles.statLabel}>Seguidores</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>980</Text>
              <Text style={styles.statLabel}>Seguidos</Text>
            </View>
          </View>

          {/* Botones */}
          <TouchableOpacity style={styles.buttonPrimary}>
            <Text style={styles.buttonPrimaryText}>Editar perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonSecondary} onPress={onClose}>
            <Text style={styles.buttonSecondaryText}>Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: "100%",
    padding: 20,
    alignItems: "center",
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#2563eb",
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
  },
  email: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 20,
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
  },
  buttonPrimary: {
    backgroundColor: "#2563eb",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 8,
    width: "80%",
    alignItems: "center",
  },
  buttonPrimaryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  buttonSecondary: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  buttonSecondaryText: {
    color: "#ef4444",
    fontWeight: "bold",
  },
});
