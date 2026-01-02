import React, { useState } from "react";
import { View, TextInput, Button, Text, Alert } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";

type LoginScreenProps = NativeStackScreenProps<
  RootStackParamList,
  "Login"
>;

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) {
      setEmailError("Email is required");
      return false;
    } else if (!emailRegex.test(value)) {
      setEmailError("Enter a valid email");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePassword = (value: string) => {
    if (!value) {
      setPasswordError("Password is required");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const handleLogin = async () => {
  const emailValid = validateEmail(email);
  const passwordValid = validatePassword(password);

  if (!emailValid || !passwordValid) return;

  try {
    setLoading(true);

    const response = await API.post("/auth/login", {
      email,
      password,  // Backend just validates format
    });

    const userId = response.data.userId || "temp-user";  // From register

    navigation.replace("Home", { userId });
  } catch (error) {
    Alert.alert("Login Failed", "Check email/password");
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
      <Text>Email *</Text>
      <TextInput
        placeholder="Enter Email"
        placeholderTextColor="#9CA3AF"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          validateEmail(text);
        }}
        style={{ borderWidth: 1, marginBottom: 5, padding: 10 }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      {emailError && <Text style={{ color: "red" }}>{emailError}</Text>}

      <Text>Password *</Text>
      <TextInput
  placeholder="Enter Password"
  placeholderTextColor="#9CA3AF"
  value={password}
  onChangeText={(text) => {
    setPassword(text);
    validatePassword(text);
  }}
  style={{ borderWidth: 1, marginBottom: 5, padding: 10 , color: "#000000" }}
  secureTextEntry
  textContentType="password"     
/>

      {passwordError && (
        <Text style={{ color: "red" }}>{passwordError}</Text>
      )}

      <Button
        title={loading ? "Logging in..." : "Login"}
        onPress={handleLogin}
        disabled={loading}
      />

      <Text
        style={{ marginTop: 20, color: "blue", textAlign: "center" }}
        onPress={() => navigation.navigate("Register")}
      >
        Don't have an account? Register
      </Text>
    </View>
  );
}
