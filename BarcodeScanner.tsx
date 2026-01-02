import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { Camera, useCameraDevices } from "react-native-vision-camera";
import {
  useNavigation,
  useRoute,
  RouteProp,
} from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";



type ScanRouteProp = RouteProp<RootStackParamList, "BarcodeScanner">;



const BarcodeScannerScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ScanRouteProp>();
  const { userId } = route.params;

  const [scanType, setScanType] = useState<"barcode" | "ingredient">("barcode");
  const [loading, setLoading] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  const devices = useCameraDevices();
  const device = devices.find((d) => d.position === "back");

 

  useEffect(() => {
    const requestPermission = async () => {
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === "granted");
      setPermissionChecked(true);
    };
    requestPermission();
  }, []);

  

  const handleScan = async () => {
    try {
      setLoading(true);

      const response = await API.post("/scan/analyze", {
        user_id: userId,
        product_name:
          scanType === "barcode"
            ? "Barcode Product"
            : "Ingredient Scan",
        ingredients_text:
          scanType === "barcode"
            ? "Wheat flour, sugar, milk solids"
            : "Milk protein, soy lecithin",
      });

      const { risk_level, detected_allergens } = response.data;

      Alert.alert(
        "Scan Result",
        risk_level === "DANGER"
          ? `⚠️ Allergens detected: ${detected_allergens.join(", ")}`
          : "✅ Safe to consume"
      );
    } catch (error) {
      Alert.alert("Error", "Scan failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  

  if (!permissionChecked) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>
          Camera permission not granted
        </Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading camera...</Text>
      </View>
    );
  }

 

  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#7e22ce" />
        </TouchableOpacity>

        <Text style={styles.title}>
          {scanType === "barcode"
            ? "Barcode Scanner"
            : "Ingredient Scanner"}
        </Text>
      </View>

      {/* Camera */}
      <View style={styles.cameraWrapper}>
        <Camera style={styles.camera} device={device} isActive />
      </View>

      {/* Scan Button */}
      <TouchableOpacity
        style={styles.scanButton}
        onPress={handleScan}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="large" />
        ) : (
          <>
            <MaterialIcons name="camera-alt" size={28} color="#fff" />
            <Text style={styles.scanText}>Scan</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Toggle */}
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          onPress={() => setScanType("barcode")}
          style={[
            styles.toggleButton,
            scanType === "barcode" && styles.activeButton,
          ]}
        >
          <MaterialIcons name="qr-code-scanner" size={24} color="#fff" />
          <Text style={styles.toggleText}>Barcode</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setScanType("ingredient")}
          style={[
            styles.toggleButton,
            scanType === "ingredient" && styles.activeButton,
          ]}
        >
          <Ionicons name="document-text" size={24} color="#fff" />
          <Text style={styles.toggleText}>Ingredients</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "space-between",
  },
  header: {
    width: "90%",
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#7e22ce",
    marginLeft: 15,
  },
  cameraWrapper: {
    width: "85%",
    height: 380,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#a855f7",
  },
  camera: {
    flex: 1,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#a855f7",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 22,
    elevation: 5,
  },
  scanText: {
    marginLeft: 8,
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  toggleContainer: {
    width: "80%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  toggleButton: {
    width: 120,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: "#a855f7",
    alignItems: "center",
  },
  activeButton: {
    backgroundColor: "#ec4899",
  },
  toggleText: {
    color: "#fff",
    fontSize: 12,
    marginTop: 4,
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffe6f0",
  },
  loadingText: {
    color: "#7e22ce",
    fontSize: 18,
    fontWeight: "600",
  },
});

export default BarcodeScannerScreen;
