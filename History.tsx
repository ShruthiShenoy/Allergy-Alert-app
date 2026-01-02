import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";


type HistoryRouteProp = RouteProp<RootStackParamList, "History">;

type HistoryItem = {
  product_name: string;
  detected_allergens?: string[];
  risk_level: string;
  scanned_at?: string;
};


const HistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<HistoryRouteProp>();
  const { userId } = route.params;

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

 

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await API.get(`/history/${userId}`);
        setHistory(response.data);
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [userId]);

  
  return (
    <LinearGradient colors={["#ffe6f0", "#ffd6eb"]} style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={26} color="#7e22ce" />
      </TouchableOpacity>

      <Text style={styles.title}>Scan History</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#7e22ce" />
      ) : history.length === 0 ? (
        <Text style={styles.emptyText}>No scan history found</Text>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.product}>{item.product_name}</Text>
              <Text style={styles.result}>
                Risk Level:{" "}
                <Text
                  style={{
                    color: item.risk_level === "DANGER" ? "#dc2626" : "#16a34a",
                  }}
                >
                  {item.risk_level}
                </Text>
              </Text>

              {item.detected_allergens?.length ? (
                <Text style={styles.allergens}>
                  Allergens: {item.detected_allergens.join(", ")}
                </Text>
              ) : (
                <Text style={styles.safe}>No allergens detected</Text>
              )}
            </View>
          )}
        />
      )}
    </LinearGradient>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    marginTop: 45,
    marginLeft: 20,
    padding: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#7e22ce",
    textAlign: "center",
    marginVertical: 10,
  },
  card: {
    backgroundColor: "#ffd8e8",
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 4,
  },
  product: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6B21A8",
  },
  result: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: "600",
  },
  allergens: {
    marginTop: 4,
    color: "#b91c1c",
    fontSize: 14,
  },
  safe: {
    marginTop: 4,
    color: "#15803d",
    fontSize: 14,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#6b21a8",
    fontSize: 16,
  },
});

export default HistoryScreen;
