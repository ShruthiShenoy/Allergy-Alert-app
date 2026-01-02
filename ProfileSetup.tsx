import React, { useState, useEffect, useRef } from "react";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  FlatList,
  Modal,
} from "react-native";
import { useRoute, RouteProp } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/RootStackParamList";
import API from "../services/api";

type ProfileSetupRouteProp = RouteProp<RootStackParamList, "ProfileSetup">;

type Allergen = {
  name: string;
  severity: string;
};

type UserProfile = {
  id: string;
  name: string;
  allergens: Allergen[];
};

const ALLERGENS = [
  "Peanuts", "Tree nuts", "Milk", "Eggs", "Wheat", "Soy",
  "Fish", "Shellfish", "Gluten", "Sesame", "Mustard", "Latex"
];

const SEVERITIES = ["Mild", "Moderate", "Severe"];

const ProfileSetup: React.FC = () => {
  const route = useRoute<ProfileSetupRouteProp>();
  const { userId } = route.params;

  const nameInputRef = useRef<TextInput>(null);
  const allergenInputRef = useRef<TextInput>(null);

  // Form states
  const [name, setName] = useState("");
  const [typedAllergen, setTypedAllergen] = useState("");
  const [selectedAllergens, setSelectedAllergens] = useState<Allergen[]>([]);
  const [dropdownIndex, setDropdownIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [tempEditProfile, setTempEditProfile] = useState<UserProfile | null>(null);

  // Profiles
  const [profiles, setProfiles] = useState<UserProfile[]>([]);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await API.get(`/profile/list/${userId}`);
      setProfiles(response.data.profiles || []);
    } catch (error) {
      console.log("No profiles yet");
    }
  };

  const suggestions = ALLERGENS.filter(
    a =>
      a.toLowerCase().includes(typedAllergen.toLowerCase()) &&
      !selectedAllergens.some(s => s.name === a)
  );

  const addAllergen = (name: string) => {
    if (!selectedAllergens.some(a => a.name.toLowerCase() === name.toLowerCase())) {
      setSelectedAllergens([...selectedAllergens, { name, severity: "Mild" }]);
    }
    setTypedAllergen("");
    setDropdownIndex(null);
  };

  const updateSeverity = (index: number, severity: string) => {
    const updated = [...selectedAllergens];
    updated[index].severity = severity;
    setSelectedAllergens(updated);
    setDropdownIndex(null);
  };

  const removeAllergen = (name: string) => {
    setSelectedAllergens(selectedAllergens.filter(a => a.name !== name));
  };

  const resetForm = () => {
    setName("");
    setTypedAllergen("");
    setSelectedAllergens([]);
    setDropdownIndex(null);
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }

    try {
      setLoading(true);
      
      if (tempEditProfile) {
        await API.put(`/profile/update-multiple/${tempEditProfile.id}/${userId}`, {
          name,
          allergens: selectedAllergens,
        });
        Alert.alert("Success", "Profile updated!");
      } else {
        await API.post(`/profile/save-multiple/${userId}`, {
          name,
          allergens: selectedAllergens,
        });
        Alert.alert("Success", "Profile saved!");
      }

      resetForm();
      setTempEditProfile(null);
      setEditModalVisible(false);
      loadProfiles();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = (profile: UserProfile) => {
    setTempEditProfile(profile);
    setName(profile.name);
    setSelectedAllergens(profile.allergens.map(a => ({ ...a })));
    setTypedAllergen("");
    setDropdownIndex(null);
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setTempEditProfile(null);
    resetForm();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Add New Profile Form */}
      <Text style={styles.header}>Add New Profile</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          ref={nameInputRef}
          style={styles.input}
          placeholder="Enter your name"
          placeholderTextColor="#9CA3AF"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Known Allergens</Text>
        
        <TextInput
          ref={allergenInputRef}
          style={styles.input}
          placeholder="Type allergen name"
          placeholderTextColor="#9CA3AF"
          value={typedAllergen}
          onChangeText={setTypedAllergen}
        />

        {typedAllergen.length > 0 && suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((allergen) => (
              <TouchableOpacity
                key={allergen}
                style={styles.suggestion}
                onPress={() => addAllergen(allergen)}
              >
                <Text style={styles.suggestionText}>{allergen}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {typedAllergen.length > 0 && 
         suggestions.length === 0 && 
         !selectedAllergens.some(a => a.name.toLowerCase() === typedAllergen.toLowerCase()) && (
          <TouchableOpacity 
            style={styles.customAddBtn}
            onPress={() => addAllergen(typedAllergen)}
          >
            <Text style={styles.customAddText}>+ Add "{typedAllergen}"</Text>
          </TouchableOpacity>
        )}

        <View style={styles.selectedAllergensContainer}>
          {selectedAllergens.map((allergen, index) => (
            <View key={`${allergen.name}-${index}`} style={styles.allergenRow}>
              <Text style={styles.allergenName}>{allergen.name}</Text>
              
              <TouchableOpacity 
                style={styles.severityBtn}
                onPress={() => setDropdownIndex(dropdownIndex === index ? null : index)}
              >
                <Text style={styles.severityText}>{allergen.severity} ▼</Text>
              </TouchableOpacity>

              {dropdownIndex === index && (
                <View style={[styles.dropdown, { zIndex: 1000 + index }]}>
                  {SEVERITIES.map((severity) => (
                    <TouchableOpacity
                      key={severity}
                      style={styles.dropdownItem}
                      onPress={() => updateSeverity(index, severity)}
                    >
                      <Text style={styles.dropdownItemText}>{severity}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <TouchableOpacity 
                style={styles.removeBtn}
                onPress={() => removeAllergen(allergen.name)}
              >
                <Text style={styles.removeText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.saveBtn, (!name.trim() || loading) && styles.saveBtnDisabled]}
        onPress={handleSaveProfile}
        disabled={!name.trim() || loading}
      >
        <Text style={styles.saveBtnText}>
          {loading ? "Saving..." : "Add Profile"}
        </Text>
      </TouchableOpacity>

      {/* Profiles Section */}
      <View style={styles.profilesSection}>
        <Text style={styles.sectionHeader}>Your Profiles</Text>
        
        {profiles.length === 0 ? (
          <Text style={styles.noProfiles}>No profiles yet. Add one above!</Text>
        ) : (
          <FlatList
            data={profiles}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.profileCard}>
                <View style={styles.cardContent}>
                  <Text style={styles.profileName}>{item.name}</Text>
                  <Text style={styles.profileAllergens} numberOfLines={2}>
                    {item.allergens.map(a => `${a.name} (${a.severity})`).join(', ')}
                  </Text>
                </View>
                
                <TouchableOpacity 
                  style={styles.editIconBtn}
                  onPress={() => handleEditProfile(item)}
                >
                  <MaterialIcons name="edit" size={24} color="#7C3AED" />
                </TouchableOpacity>
              </View>
            )}
            scrollEnabled={false}
          />
        )}
      </View>

      {/* ✅ SMALL CENTERED MODAL */}
      {/* ✅ FIXED-SIZE CENTERED WHITE CARD */}
<Modal
  visible={editModalVisible}
  animationType="fade"
  transparent={true}
  onRequestClose={closeEditModal}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      {/* Header */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Edit Profile</Text>
        <TouchableOpacity 
          style={styles.modalCloseBtn}
          onPress={closeEditModal}
        >
          <MaterialIcons name="close" size={24} color="#6B21A8" />
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.modalBody} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.modalBodyContent}
        nestedScrollEnabled={true} 
      >
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter profile name"
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Known Allergens</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Type allergen name"
            placeholderTextColor="#9CA3AF"
            value={typedAllergen}
            onChangeText={setTypedAllergen}
          />

          {typedAllergen.length > 0 && suggestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              {suggestions.map((allergen) => (
                <TouchableOpacity
                  key={allergen}
                  style={styles.suggestion}
                  onPress={() => addAllergen(allergen)}
                >
                  <Text style={styles.suggestionText}>{allergen}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {typedAllergen.length > 0 && 
           suggestions.length === 0 && 
           !selectedAllergens.some(a => a.name.toLowerCase() === typedAllergen.toLowerCase()) && (
            <TouchableOpacity 
              style={styles.customAddBtn}
              onPress={() => addAllergen(typedAllergen)}
            >
              <Text style={styles.customAddText}>+ Add "{typedAllergen}"</Text>
            </TouchableOpacity>
          )}

          <View style={styles.selectedAllergensContainer}>
            {selectedAllergens.map((allergen, index) => (
              <View key={`${allergen.name}-${index}`} style={styles.allergenRow}>
                <Text style={styles.allergenName}>{allergen.name}</Text>
                
                <TouchableOpacity 
                  style={styles.severityBtn}
                  onPress={() => setDropdownIndex(dropdownIndex === index ? null : index)}
                >
                  <Text style={styles.severityText}>{allergen.severity} ▼</Text>
                </TouchableOpacity>

                {dropdownIndex === index && (
                  <View style={[styles.dropdown, { zIndex: 2000 + index }]}>
                    {SEVERITIES.map((severity) => (
                      <TouchableOpacity
                        key={severity}
                        style={styles.dropdownItem}
                        onPress={() => updateSeverity(index, severity)}
                      >
                        <Text style={styles.dropdownItemText}>{severity}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <TouchableOpacity 
                  style={styles.removeBtn}
                  onPress={() => removeAllergen(allergen.name)}
                >
                  <Text style={styles.removeText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
       {/* <View style={{ height: 50 }} /> */}
      </ScrollView>

      {/* Fixed Buttons */}
      <View style={styles.modalFooter}>
        <TouchableOpacity 
          style={styles.cancelBtn}
          onPress={closeEditModal}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.saveBtn, (!name.trim() || loading) && styles.saveBtnDisabled]}
          onPress={handleSaveProfile}
          disabled={!name.trim() || loading}
        >
          <Text style={styles.saveBtnText}>
            {loading ? "Saving..." : "Update Profile"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#F7D9FF",
    flexGrow: 1,
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 25,
    textAlign: "center",
    color: "#5b21b6",
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#6B21A8",
  },
  input: {
    borderWidth: 1,
    borderColor: "#D0BDF4",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#fff",
    fontSize: 16,
    color: "#1F2937",  
  },
  suggestionsContainer: {
    marginTop: 8,
    maxHeight: 120,
  },
  suggestion: {
    backgroundColor: "#EDE9FE",
    padding: 12,
    borderRadius: 8,
    marginTop: 6,
  },
  suggestionText: {
    color: "#7C3AED",
    fontWeight: "500",
  },
  selectedAllergensContainer: {
    marginTop: 12,
  },
  allergenRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    elevation: 2,
    minHeight: 65,
    position:"relative",
  },
  allergenName: {
    flex: 2,
    fontWeight: "600",
    color: "#4C1D95",
  },
  severityBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#EDE9FE",
    borderRadius: 20,
    marginRight: 12,
  },
  severityText: {
    color: "#7C3AED",
    fontWeight: "500",
    marginRight: 4,
  },
  dropdown: {
    position: "absolute",
    top: 55,
    left: 150,
    right:60,
    width: 150,  
    height: 150,
    backgroundColor: "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    borderWidth: 1,
  borderColor: "#EDE9FE",
 
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownItemText: {
    color: "#4C1D95",
    fontWeight: "500",
  },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
  },
  removeText: {
    color: "#DC2626",
    fontSize: 18,
    fontWeight: "bold",
  },
  customAddBtn: {
    backgroundColor: "#DBEAFE",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
  customAddText: {
    color: "#1D4ED8",
    fontWeight: "600",
    textAlign: "center",
  },
  saveBtn: {
    backgroundColor: "#A78BFA",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 10,
    alignItems: "center",
    minHeight: 44,
  },
  saveBtnDisabled: {
    backgroundColor: "#D1D5DB",
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  cancelBtn: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    flex: 1,
  },
  cancelBtnText: {
    color: "#DC2626",
    fontWeight: "600",
  },
  profilesSection: {
    marginTop: 30,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
    color: "#5b21b6",
  },
  noProfiles: {
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 16,
  },
  profileCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    position: "relative",
  },
  cardContent: {
    paddingRight: 50,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4C1D95",
    marginBottom: 4,
  },
  profileAllergens: {
    fontSize: 14,
    color: "#6B7280",
  },
  editIconBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#EDE9FE",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },

  // ✅ SMALL MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",  // ✅ Dark overlay
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: "90%",
    maxWidth: 400,
    maxHeight: "80%",
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  modalCard: {
  backgroundColor: "#fff",
  borderRadius: 24,
  width: "95%",
  maxWidth: 380,           // ✅ FIXED WIDTH
  height: 600,             // ✅ FIXED HEIGHT
  elevation: 30,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 20 },
  shadowOpacity: 0.4,
  shadowRadius: 25,
},
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#EDE9FE",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#5b21b6",
    flex:1,
  },
  modalCloseBtn: {
    padding: 8,
  },
  modalBody: {
  flex: 1,
  paddingHorizontal: 24,
},
modalBodyContent: {
  paddingVertical: 20,
  paddingBottom: 10,  // Space for buttons
},
modalFooter: {
  flexDirection: "row",
  padding: 20,
  gap: 12,
  borderTopWidth: 1,
  borderTopColor: "#F3E8FF",
  backgroundColor: "#FAF5FF",
  borderBottomLeftRadius: 24,
  borderBottomRightRadius: 24,
},
  modalScroll: {
    flex: 1,
    padding: 20,
  },
  modalButtons: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
  },
});

export default ProfileSetup;
