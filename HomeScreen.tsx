import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import LinearGradient from "react-native-linear-gradient";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";

type HomeNavProp = NativeStackNavigationProp<RootStackParamList, "Home">;
type HomeRouteProp = RouteProp<RootStackParamList, "Home">;

const { width } = Dimensions.get("window");

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();
  const route = useRoute<HomeRouteProp>();

  const { userId } = route.params; // ✅ SAFE

  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>
      <Text style={styles.title}>Allergy Alert</Text>

      <TouchableOpacity
        style={styles.scanButtonWrapper}
        onPress={() => navigation.navigate("BarcodeScanner", { userId })}
      >
        <LinearGradient colors={["#a855f7", "#ec4899"]} style={styles.scanButton}>
          <MaterialIcons name="camera-alt" size={40} color="#fff" />
          <Text style={styles.scanButtonText}>Scan Ingredients / Barcode</Text>
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.bottomRow}>
        <IconBtn
          label="History"
          icon={<FontAwesome5 name="history" size={22} color="#fff" />}
          onPress={() => navigation.navigate("History", { userId })}
        />

        <IconBtn
          label="SOS"
          icon={<Ionicons name="alert-circle" size={24} color="#fff" />}
          onPress={() => navigation.navigate("SOS", { userId })}
        />

        <IconBtn
          label="Account"
          icon={<MaterialIcons name="person-outline" size={24} color="#fff" />}
          onPress={() => navigation.navigate("Account", { userId })}
        />
      </View>
    </LinearGradient>
  );
};

const IconBtn = ({ label, icon, onPress }: any) => (
  <View style={styles.iconContainer}>
    <TouchableOpacity onPress={onPress}>
      <LinearGradient colors={["#8b5cf6", "#6366f1"]} style={styles.iconButton}>
        {icon}
      </LinearGradient>
    </TouchableOpacity>
    <Text style={styles.iconLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "space-between", alignItems: "center", paddingVertical: 60 },
  title: { fontSize: 30, fontWeight: "700", color: "#7e22ce" },
  scanButtonWrapper: { alignItems: "center" },
  scanButton: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    justifyContent: "center",
    alignItems: "center",
  },
  scanButtonText: { color: "#fff", fontWeight: "600", marginTop: 8, textAlign: "center" },
  bottomRow: { flexDirection: "row", width: "80%", justifyContent: "space-evenly" },
  iconContainer: { alignItems: "center" },
  iconButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  iconLabel: { marginTop: 6, fontSize: 13, fontWeight: "600", color: "#6B21A8" },
});

export default HomeScreen;
