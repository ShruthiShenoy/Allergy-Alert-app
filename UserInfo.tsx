import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";



type UserInfoRouteProp = RouteProp<
  RootStackParamList,
  "UserInfo"
>;

type UserData = {
  name: string;
  email: string;
  phone: string;
  gender: string;
  dob: string;
};



const UserInfo: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<UserInfoRouteProp>();


if (!route.params?.userId) {
  return (
    <View style={styles.center}>
      <Text>User ID missing</Text>
    </View>
  );
}

const { userId } = route.params;


  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await API.get(`/user/${userId}`);
        setUser(response.data.user);
      } catch (error) {
        console.error("Failed to fetch user", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7e22ce" />
        <Text>Loading user info...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>Failed to load user data</Text>
      </View>
    );
  }



  return (
    <LinearGradient colors={["#f9e6ff", "#f5d4ff"]} style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="#7C3AED" />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.header}>User Information</Text>

        <InfoItem
          label="Full Name"
          value={user.name}
          icon={<Ionicons name="person-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Email"
          value={user.email}
          icon={<MaterialIcons name="email" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Phone"
          value={user.phone || "Not provided"}
          icon={<Ionicons name="call-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Gender"
          value={user.gender || "Not specified"}
          icon={<Ionicons name="person-outline" size={26} color="#8b5cf6" />}
        />

        <InfoItem
          label="Date of Birth"
          value={user.dob}
          icon={<MaterialIcons name="cake" size={26} color="#8b5cf6" />}
        />
      </ScrollView>
    </LinearGradient>
  );
};


const InfoItem = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) => (
  <View style={styles.infoCard}>
    <View style={styles.iconWrapper}>{icon}</View>
    <View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  </View>
);


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  backBtn: {
    marginBottom: 10,
    padding: 5,
  },
  header: {
    fontSize: 26,
    fontWeight: "700",
    color: "#5b21b6",
    marginBottom: 20,
    textAlign: "center",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    elevation: 4,
  },
  iconWrapper: {
    width: 40,
    alignItems: "center",
  },
  label: {
    fontSize: 13,
    color: "#7c3aed",
    fontWeight: "600",
  },
  value: {
    fontSize: 17,
    fontWeight: "700",
    color: "#4c1d95",
    marginTop: 2,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default UserInfo;
