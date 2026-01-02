import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const AllergenDetection = ({ route, navigation }) => {
  const { detected } = route.params;

  const getRiskColor = () => {
    switch (detected.risk.toLowerCase()) {
      case 'low':
        return '#4ade80';
      case 'medium':
        return '#facc15';
      case 'high':
      case 'severe':
        return '#ef4444';
      default:
        return '#a855f7';
    }
  };

  return (
    <LinearGradient colors={['#ffe6f0', '#ffd6eb']} style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={26} color="#7e22ce" />
      </TouchableOpacity>

      <Text style={styles.header}>Detected Allergen</Text>

      <View style={styles.card}>
        <Text style={styles.allergenName}>{detected.name}</Text>

        <View style={[styles.riskBadge, { backgroundColor: getRiskColor() }]}>
          <Text style={styles.riskText}>Risk: {detected.risk}</Text>
        </View>
      </View>

      <Text style={styles.subHeader}>Safe Alternatives</Text>

      <ScrollView style={{ width: '90%' }}>
        {detected.alternatives.map((item, index) => (
          <View key={index} style={styles.altCard}>
            <Text style={styles.altText}>{item}</Text>
          </View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 50 },
  backBtn: { position: 'absolute', left: 20, top: 40 },
  header: { fontSize: 26, fontWeight: '800', color: '#7e22ce', marginBottom: 20 },
  card: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    elevation: 4,
    alignItems: 'center',
    marginBottom: 25,
  },
  allergenName: { fontSize: 22, fontWeight: '700', color: '#a855f7', marginBottom: 10 },
  riskBadge: {
    paddingVertical: 6,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginTop: 10,
  },
  riskText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  subHeader: { fontSize: 20, color: '#7e22ce', fontWeight: '700', marginBottom: 15 },
  altCard: {
    backgroundColor: '#f5faff',
    padding: 12,
    borderRadius: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#d9d9ff',
  },
  altText: { color: '#724baf', fontSize: 16, fontWeight: '600' },
});

export default AllergenDetection;
