import React, { useState } from 'react';
import API from "../services/api";
import {
  View, TextInput, Button, Text, Alert,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootStackParamList';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [email, setEmail] = useState('');

  /* ✅ ADDED */
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const isValidDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    return date instanceof Date && !isNaN(date.getTime()) && date < now;
  };

  const validateName = (name: string) => (name.trim() ? '' : 'Name is required');

  const validateDob = (dob: string) => {
    if (!dob.trim()) return 'Date of Birth is required';
    if (!isValidDate(dob)) return 'Enter a valid date in the past (YYYY-MM-DD)';
    return '';
  };

  const validateEmail = (email: string) => {
    if (!email.trim()) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) ? '' : 'Enter a valid email';
  };

  /* ✅ ADDED */
  const validatePhone = (phone: string) => {
    if (!phone.trim()) return 'Phone number is required';
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone)
      ? ''
      : 'Enter valid 10-digit phone number';
  };

  const validateGender = (gender: string) =>
    gender ? '' : 'Please select gender';

  const validatePassword = (password: string) => {
    if (!password) return 'Password is required';
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+~`|}{[\]:;?><,./-=]).{8,}$/;
    return passwordRegex.test(password)
      ? ''
      : 'Must have 8+ chars, uppercase, lowercase, number & special char';
  };

  const validateConfirmPassword = (confirmPassword: string, password: string) => {
    if (!confirmPassword) return 'Confirm your password';
    return confirmPassword === password ? '' : 'Passwords do not match';
  };

  const handleRegister = async () => {
    const newErrors = {
      name: validateName(name),
      dob: validateDob(dob),
      email: validateEmail(email),

      /* ✅ ADDED */
      phone: validatePhone(phone),
      gender: validateGender(gender),

      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(confirmPassword, password),
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some(e => e);
    if (hasErrors) return;

    try {
      const response = await API.post("/user/create", {
        name,
        email,
        dob,

        /* ✅ ADDED */
        phone,
        gender,
      });

      const userId = response.data.user_id;
      navigation.replace("Home", { userId });

    } catch (error: any) {
      Alert.alert("Registration Failed", error.message);
    }
  };

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      setDob(formattedDate);
      setErrors(prev => ({ ...prev, dob: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}>

        {/* NAME */}
        <Text>Name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={{ borderWidth: 1, padding: 10, marginBottom: 5 }}
        />
        {!!errors.name && <Text style={{ color: 'red' }}>{errors.name}</Text>}

        {/* DOB */}
        <Text>Date of Birth *</Text>
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={{ borderWidth: 1, padding: 10, marginBottom: 5 }}
        >
          <Text>{dob || 'Select Date of Birth'}</Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={dob ? new Date(dob) : new Date()}
            mode="date"
            maximumDate={new Date()}
            onChange={onChangeDate}
          />
        )}
        {!!errors.dob && <Text style={{ color: 'red' }}>{errors.dob}</Text>}

        {/* ✅ PHONE */}
        <Text>Phone Number *</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="number-pad"
          maxLength={10}
          style={{ borderWidth: 1, padding: 10, marginBottom: 5 }}
        />
        {!!errors.phone && <Text style={{ color: 'red' }}>{errors.phone}</Text>}

        {/* ✅ GENDER */}
        <Text>Gender *</Text>
        <View style={{ flexDirection: 'row', marginBottom: 5 }}>
          {['Male', 'Female', 'Other'].map(g => (
            <TouchableOpacity
              key={g}
              onPress={() => setGender(g)}
              style={{
                padding: 10,
                borderWidth: 1,
                marginRight: 10,
                backgroundColor: gender === g ? '#ddd' : '#fff'
              }}
            >
              <Text>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {!!errors.gender && <Text style={{ color: 'red' }}>{errors.gender}</Text>}

        {/* EMAIL */}
        <Text>Email *</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          style={{ borderWidth: 1, padding: 10, marginBottom: 5 }}
        />
        {!!errors.email && <Text style={{ color: 'red' }}>{errors.email}</Text>}
          {/* PASSWORD */}
<Text>
  Create Password <Text style={{ color: 'red' }}>*</Text>
</Text>

<View
  style={{
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: errors.password ? 'red' : '#ccc',
    marginBottom: errors.password ? 5 : 20,
    alignItems: 'center',
    paddingHorizontal: 10,
  }}
>
  <TextInput
    placeholder="Create Password"
    value={password}
    onChangeText={text => {
      setPassword(text);
      if (errors.password) {
        setErrors(prev => ({ ...prev, password: validatePassword(text) }));
      }
    }}
    secureTextEntry={!showPassword}
    style={{ flex: 1, paddingVertical: 10 }}
  />

  <Text
    style={{ color: 'blue', padding: 10 }}
    onPress={() => setShowPassword(prev => !prev)}
  >
    {showPassword ? 'Hide' : 'Show'}
  </Text>
</View>

{!!errors.password && (
  <Text style={{ color: 'red', marginBottom: 15 }}>
    {errors.password}
  </Text>
)}

{/* CONFIRM PASSWORD */}
<Text>
  Confirm Password <Text style={{ color: 'red' }}>*</Text>
</Text>

<View
  style={{
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: errors.confirmPassword ? 'red' : '#ccc',
    marginBottom: errors.confirmPassword ? 5 : 20,
    alignItems: 'center',
    paddingHorizontal: 10,
  }}
>
  <TextInput
    placeholder="Confirm Password"
    value={confirmPassword}
    onChangeText={text => {
      setConfirmPassword(text);
      if (errors.confirmPassword) {
        setErrors(prev => ({
          ...prev,
          confirmPassword: validateConfirmPassword(text, password),
        }));
      }
    }}
    secureTextEntry={!showConfirmPassword}
    style={{ flex: 1, paddingVertical: 10 }}
  />

  <Text
    style={{ color: 'blue', padding: 10 }}
    onPress={() => setShowConfirmPassword(prev => !prev)}
  >
    {showConfirmPassword ? 'Hide' : 'Show'}
  </Text>
</View>

{!!errors.confirmPassword && (
  <Text style={{ color: 'red', marginBottom: 15 }}>
    {errors.confirmPassword}
  </Text>
)}

        {/* PASSWORDS — UNCHANGED */}
        {/* (your existing password + confirm password UI stays exactly the same) */}

        <Button title="Register" onPress={handleRegister} />

        <Text
          style={{ marginTop: 20, color: 'blue', textAlign: 'center' }}
          onPress={() => navigation.navigate('Login')}
        >
          Already have an account? Login
        </Text>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}
