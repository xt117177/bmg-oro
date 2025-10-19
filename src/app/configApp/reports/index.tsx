import React, { useState } from "react";
import { View, StyleSheet, ImageBackground, TouchableOpacity, ScrollView } from "react-native";
import { Avatar, Text, Portal, Dialog, TextInput, Button } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import Svg, { Path } from "react-native-svg";
import LinearGradient from "react-native-linear-gradient"; // 👈 importa el gradiente

export default function ProfileAdminScreen() {
  const [darkMode, setDarkMode] = useState(true); // 👈 para probar

  const backgroundColors = darkMode
    ? ["#0a0f1c", "#1a1f2c"]
    : ["#0056b3", "#007bff"];

  const [profile, setProfile] = useState({
    name: "Ricardo Lara",
    email: "ricardo@example.com",
    company: "TechCorp SAC",
    logo: "https://picsum.photos/200",
  });

  const [editField, setEditField] = useState("");
  const [modalValue, setModalValue] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  const openEditModal = (field, currentValue) => {
    if (field === "logo") {
      pickImage();
    } else {
      setEditField(field);
      setModalValue(currentValue);
      setModalVisible(true);
    }
  };

  const handleSave = () => {
    setProfile({ ...profile, [editField]: modalValue });
    setModalVisible(false);
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Se necesita permiso para acceder a la galería.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      setProfile({ ...profile, logo: result.assets[0].uri });
    }
  };

  const iconColor = "#FFD700";

  const InfoRow = ({ icon: Icon, label, value, field }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <Icon />
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>{value}</Text>
        </View>
      </View>
      <TouchableOpacity onPress={() => openEditModal(field, value)}>
        <Text style={styles.editText}>Editar</Text>
      </TouchableOpacity>
    </View>
  );

  const AccountIcon = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"
        fill={iconColor}
      />
    </Svg>
  );

  const EmailIcon = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M4 4h16v16H4V4zm8 7L4 6v12h16V6l-8 5z" fill={iconColor} />
    </Svg>
  );

  const OfficeIcon = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M3 3h18v18H3V3zm5 5H6v2h2V8zm0 4H6v2h2v-2zm6-4h-2v2h2V8zm0 4h-2v2h2v-2z" fill={iconColor} />
    </Svg>
  );

  const ImageIcon = () => (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"
        fill={iconColor}
      />
    </Svg>
  );

  return (
    <LinearGradient colors={backgroundColors} style={styles.container}>
      <ScrollView>
        {/* Portada */}
        <ImageBackground
          source={{ uri: "https://picsum.photos/800/400" }}
          style={styles.headerBackground}
        >
          <Avatar.Image size={110} source={{ uri: profile.logo }} style={styles.avatar} />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.role}>{profile.company}</Text>
          <View style={styles.actionRow}>
            <Button mode="contained" style={styles.actionButton}>
              Seguir
            </Button>
            <Button mode="outlined" textColor="#FFD700" style={styles.actionButton}>
              Mensaje
            </Button>
          </View>
        </ImageBackground>

        {/* Info del usuario */}
        <View style={styles.infoContainer}>
          <InfoRow icon={AccountIcon} label="Nombre" value={profile.name} field="name" />
          <InfoRow icon={EmailIcon} label="Email" value={profile.email} field="email" />
          <InfoRow icon={OfficeIcon} label="Empresa" value={profile.company} field="company" />
          <InfoRow icon={ImageIcon} label="Logo" value="Cambiar imagen" field="logo" />
        </View>

        {/* Modal de edición */}
        <Portal>
          <Dialog visible={modalVisible} onDismiss={() => setModalVisible(false)}>
            <Dialog.Title>Editar {editField}</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label={editField}
                value={modalValue}
                onChangeText={(text) => setModalValue(text)}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setModalVisible(false)}>Cancelar</Button>
              <Button onPress={handleSave}>Guardar</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBackground: {
    paddingTop: 40,
    paddingBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFD700",
  },
  role: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: "row",
    marginTop: 10,
    gap: 10,
  },
  actionButton: {
    borderColor: "#FFD700",
    borderWidth: 1,
  },
  infoContainer: {
    padding: 15,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(255,255,255,0.2)",
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: "#FFD700",
    fontWeight: "bold",
  },
  infoValue: {
    fontSize: 14,
    color: "#fff",
  },
  editText: {
    color: "#FFD700",
    fontWeight: "bold",
  },
});
