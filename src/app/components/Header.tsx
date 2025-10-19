import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  Switch,
  Dimensions,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useDarkMode } from "../../context/DarkModeContext";
import { LinearGradient } from "expo-linear-gradient";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Íconos
const BoxIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const TransactionIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 17h5l-1.405-1.405M13 7h4l-1.405-1.405M6 17h2a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2z"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MegaphoneIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 17v-2a4 4 0 014-4h5m-7 6l4 4m0-4l-4 4"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AdminIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 12c2.28 0 4-1.72 4-4s-1.72-4-4-4-4 1.72-4 4 1.72 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const UserIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 12c2.28 0 4-1.72 4-4s-1.72-4-4-4-4 1.72-4 4 1.72 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LogoutIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M17 16l4-4m0 0l-4-4m4 4H7"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const Header = () => {
  const { top } = useSafeAreaInsets();
  const router = useRouter();
  const { darkMode, setDarkMode } = useDarkMode();

  const [menuVisible, setMenuVisible] = useState(false);
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});
  const [slideAnim] = useState(new Animated.Value(-250));

  const toggleMenu = () => (menuVisible ? closeMenu() : openMenu());
  const openMenu = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => setMenuVisible(true));
  };
  const closeMenu = () => {
    Animated.timing(slideAnim, {
      toValue: -250,
      duration: 300,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => setMenuVisible(false));
  };

  const toggleSection = (title: string) => {
    setExpanded((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const sections = [
    {
      title: "General",
      items: [
        { title: "Reportes", icon: <BoxIcon />, route: "configApp/reports" },
        { title: "Apertura de Caja", icon: <BoxIcon />, route: "configApp/start-day" },
        { title: "Transacciones", icon: <TransactionIcon />, route: "configApp/transactions" },
        { title: "Anuncios", icon: <MegaphoneIcon />, route: "configApp/news-register" },
        { title: "Usuarios", icon: <MegaphoneIcon />, route: "configApp/users" },
      ],
    },
    {
      title: "Cuenta",
      items: [
        { title: "Perfil Admin", icon: <AdminIcon />, route: "configApp/profile_admin" },
        { title: "Cerrar sesión", icon: <LogoutIcon />, route: "auth/login" },
      ],
    },
  ];

  return (
    <View style={{ paddingTop: top }} className="z-10">
      <LinearGradient
        colors={darkMode ? ["#0f172a", "#1e293b"] : ["#2563eb", "#1d4ed8"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          paddingHorizontal: 16,
          height: 56,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={toggleMenu}>
            <Text className="text-white text-xl">{menuVisible ? "✖️" : "☰"}</Text>
          </TouchableOpacity>
          <Text className="text-white font-bold text-sm">bmg-oro</Text>
        </View>

        <View className="flex-row items-center gap-4">
          <Text className="text-white">{darkMode ? "🌙" : "☀️"}</Text>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            thumbColor={darkMode ? "#facc15" : "#ccc"}
            trackColor={{ false: "#767577", true: "#d97706" }}
          />
        </View>
      </LinearGradient>

      {/* Menú lateral */}
      {menuVisible && (
        <Animated.View
          style={{
            transform: [{ translateX: slideAnim }],
            position: "absolute",
            top: top + 55,
            left: 0,
            width: "70%",
            height: SCREEN_HEIGHT - top - 63,
            backgroundColor: "#1e3a8a",
            paddingHorizontal: 16,
            paddingVertical: 20,
            zIndex: 100,
          }}
        >
          <Text className="text-gray-300 font-bold text-lg mb-6 border-b border-blue-400 pb-2">
            Menú Principal
          </Text>
          {sections.map((section, idx) => (
            <View key={idx} className="mb-4">
              <TouchableOpacity
                onPress={() => toggleSection(section.title)}
                className="flex-row justify-between items-center mb-2"
              >
                <Text className="text-gray-200 font-semibold text-base">
                  {section.title}
                </Text>
                <Text className="text-gray-400">
                  {expanded[section.title] ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>
              {expanded[section.title] &&
                section.items.map((item, i) => (
                  <TouchableOpacity
                    key={i}
                    className="flex-row items-center gap-3 py-2 pl-4"
                    onPress={() => {
                      router.push(`/${item.route}`);
                      closeMenu();
                    }}
                  >
                    <View className="p-2 rounded-full bg-blue-700">
                      {item.icon}
                    </View>
                    <Text className="text-gray-300 text-base">{item.title}</Text>
                  </TouchableOpacity>
                ))}
            </View>
          ))}
          <Text className="text-center text-gray-400 text-sm mt-6">
            Versión 1.0.0
          </Text>
        </Animated.View>
      )}

      {/* Overlay al abrir menú */}
      {menuVisible && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={closeMenu}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            zIndex: 50,
          }}
        />
      )}
    </View>
  );
};

export default Header;
