import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";


type SOSRouteProp = RouteProp<RootStackParamList, "SOS">;



const SOS: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<SOSRouteProp>();
  const { userId } = route.params;

  const [loading, setLoading] = useState(false);

  

  const handleSOS = async () => {
    Alert.alert(
      "Confirm SOS",
      "Are you sure you want to send an emergency SOS?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);

              await API.post("/sos/send", {
                user_id: userId,
              });

              Alert.alert(
                "SOS Sent",
                "Your emergency contact has been notified."
              );
            } catch (error) {
              Alert.alert("Error", "Failed to send SOS");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };


  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#7e22ce" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.centerContent}>
        <Text style={styles.warningTitle}>Emergency SOS</Text>

        <Text style={styles.description}>
          Press the button below if you are experiencing a severe allergic
          reaction.
        </Text>

        <TouchableOpacity
          style={styles.sosButton}
          activeOpacity={0.8}
          onPress={handleSOS}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="large" />
          ) : (
            <>
              <Ionicons name="alert" size={42} color="#fff" />
              <Text style={styles.sosText}>SEND SOS</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.note}>
          Emergency contacts will be alerted immediately.
        </Text>
      </View>
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7D9FF",
  },
  header: {
    paddingTop: 45,
    paddingHorizontal: 15,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 25,
    marginTop: 30,
  },
  warningTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#a21caf",
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: "#4a044e",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
  },
  sosButton: {
    backgroundColor: "#e11d48",
    width: 170,
    height: 170,
    borderRadius: 85,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
  sosText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
  },
  note: {
    marginTop: 25,
    fontSize: 14,
    color: "#4a044e",
    textAlign: "center",
    width: "80%",
  },
});

export default SOS;
