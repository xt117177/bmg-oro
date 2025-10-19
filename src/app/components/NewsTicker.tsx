// components/NewsTicker.tsx
import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

type Props = {
  news: { id: string; title: string; detail: string }[];
  onSelect: (item: { id: string; title: string; detail: string }) => void;
};

export default function NewsTicker({ news, onSelect }: Props) {
  const scrollX = useRef(new Animated.Value(0)).current;

  // duplicamos la lista para simular bucle
  const tickerData = [...news, ...news];

  useEffect(() => {
    let isMounted = true;

    const animate = () => {
      if (!isMounted) return;
      scrollX.setValue(0);
      Animated.timing(scrollX, {
        toValue: width * tickerData.length,
        duration: tickerData.length * 3000, // velocidad: 3s por item
        useNativeDriver: true,
      }).start(() => {
        animate(); // vuelve a empezar (loop infinito)
      });
    };

    animate();
    return () => {
      isMounted = false;
    };
  }, [scrollX, tickerData]);

  const translateX = scrollX.interpolate({
    inputRange: [0, width * tickerData.length],
    outputRange: [0, -width * tickerData.length],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.tickerRow,
          { transform: [{ translateX }] },
        ]}
      >
        {tickerData.map((item, index) => (
          <TouchableOpacity
            key={`${item.id}-${index}`}
            onPress={() => onSelect(item)}
            style={styles.newsItem}
          >
            <Text style={styles.newsText}>📰 {item.title}</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    backgroundColor: "#FFD700",
    overflow: "hidden",
    borderRadius: 8,
    justifyContent: "center",
  },
  tickerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  newsItem: {
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  newsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
});
export default NewsTicker;
