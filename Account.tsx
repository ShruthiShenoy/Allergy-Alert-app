import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";



type AccountNavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Account"
>;

type AccountRouteProp = RouteProp<
  RootStackParamList,
  "Account"
>;



const Account: React.FC = () => {
  const navigation = useNavigation<AccountNavProp>();
  const route = useRoute<AccountRouteProp>();

  /* ✅ SAFE PARAM HANDLING */
  if (!route.params?.userId) {
    return (
      <View style={styles.center}>
        <Text>User ID missing</Text>
      </View>
    );
  }

  const { userId } = route.params;

  const [menuVisible, setMenuVisible] = useState(false);

  const menuItems: {
    title: string;
    icon: React.ReactNode;
    screen: keyof RootStackParamList;
  }[] = [
    {
      title: "User Info",
      icon: <Ionicons name="person-outline" size={22} color="#8b5cf6" />,
      screen: "UserInfo",
    },
    {
      title: "Profile Setup",
      icon: <MaterialIcons name="settings" size={22} color="#8b5cf6" />,
      screen: "ProfileSetup",
    },
    {
      title: "About App",
      icon: <FontAwesome5 name="info-circle" size={20} color="#8b5cf6" />,
      screen: "About",
    },
  ];

  return (
    <LinearGradient colors={["#f9e6ff", "#f5d4ff"]} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#7e22ce" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Account</Text>

        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Ionicons name="ellipsis-vertical" size={26} color="#7e22ce" />
        </TouchableOpacity>
      </View>

      {/* MENU LIST */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.listItem}
            onPress={() =>
              navigation.navigate(item.screen as any, { userId })
            }
          >
            <View style={styles.iconWrapper}>{item.icon}</View>
            <Text style={styles.listText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color="#a855f7" />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* MENU MODAL */}
      <Modal visible={menuVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuBox}>
            <Text style={styles.menuText}>Change Password</Text>
            <Text style={styles.menuText}>Help & Support</Text>
            <Text style={[styles.menuText, { color: "red" }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </LinearGradient>
  );
};



const styles = StyleSheet.create({
  container: { flex: 1, padding: 18 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#7e22ce",
  },

  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 16,
    marginVertical: 8,
    borderRadius: 16,
  },

  iconWrapper: { width: 34, alignItems: "center" },

  listText: {
    flex: 1,
    marginLeft: 18,
    fontSize: 17,
    fontWeight: "600",
    color: "#5b21b6",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
    padding: 20,
  },

  menuBox: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
  },

  menuText: {
    fontSize: 16,
    fontWeight: "600",
    marginVertical: 8,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Account;