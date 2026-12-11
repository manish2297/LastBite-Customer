import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, Switch, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';

export default function ProfileModal({ visible, onClose, onSaveSuccess }) {
  const { profile, updateProfile } = useCustomer();
  const [name, setName] = useState(profile.name || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [locality, setLocality] = useState(profile.locality || 'City Centre, Durgapur');
  const [vegOnly, setVegOnly] = useState(profile.vegOnly || false);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateProfile({
      name,
      phone,
      locality,
      vegOnly,
    });
    setIsEditing(false);
    if (onSaveSuccess) onSaveSuccess();
  };

  const handleToggleVeg = async (val) => {
    Haptics.selectionAsync();
    setVegOnly(val);
    await updateProfile({ vegOnly: val });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.closeBtn}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onClose();
            }}
          >
            <Text style={styles.closeText}>✕ Close</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Profile</Text>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.7}
            onPress={() => {
              if (isEditing) {
                handleSave();
              } else {
                setIsEditing(true);
              }
            }}
          >
            <Text style={styles.editText}>{isEditing ? 'Save' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Avatar and basic info */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarEmoji}>😋</Text>
            </View>
            <Text style={styles.userName}>{profile.name}</Text>
            <Text style={styles.userPhone}>{profile.phone}</Text>
            <Text style={styles.userCity}>📍 {profile.locality}</Text>
          </View>

          {/* Eco Impact Tracker Dashboard */}
          <View style={styles.impactCard}>
            <View style={styles.impactHeader}>
              <Text style={styles.impactTitle}>YOUR FOOD RESCUE IMPACT</Text>
              <View style={styles.impactBadge}>
                <Text style={styles.impactBadgeText}>Zero Waste Hero</Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statEmoji}>🥡</Text>
                <Text style={styles.statValue}>{profile.mealsSavedCount || 0}</Text>
                <Text style={styles.statLabel}>Boxes Saved</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statEmoji}>💰</Text>
                <Text style={styles.statValue}>₹{profile.moneySavedTotal || 0}</Text>
                <Text style={styles.statLabel}>Money Saved</Text>
              </View>

              <View style={styles.statBox}>
                <Text style={styles.statEmoji}>🌱</Text>
                <Text style={styles.statValue}>{profile.co2SavedKg || 0} kg</Text>
                <Text style={styles.statLabel}>CO₂ Prevented</Text>
              </View>
            </View>
          </View>

          {/* Dietary Preference Switch */}
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={styles.switchTitle}>🌱 Pure Vegetarian Mode</Text>
                <Text style={styles.switchSub}>
                  Filter feed to show only vegetarian and bakery surplus drops.
                </Text>
              </View>
              <Switch
                value={vegOnly}
                onValueChange={handleToggleVeg}
                trackColor={{ false: '#E5E7EB', true: '#86EFAC' }}
                thumbColor={vegOnly ? theme.colors.forestGreen : '#9CA3AF'}
              />
            </View>
          </View>

          {/* Editable Form */}
          {isEditing && (
            <View style={styles.card}>
              <Text style={styles.cardSectionTitle}>EDIT DETAILS</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>FULL NAME</Text>
                <TextInput
                  style={styles.inputField}
                  value={name}
                  onChangeText={setName}
                  placeholder="Rahul Sharma"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>PHONE NUMBER</Text>
                <TextInput
                  style={styles.inputField}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+91 98765 43210"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>LOCALITY</Text>
                <TextInput
                  style={styles.inputField}
                  value={locality}
                  onChangeText={setLocality}
                  placeholder="City Centre, Durgapur"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <TouchableOpacity style={styles.saveActionBtn} activeOpacity={0.85} onPress={handleSave}>
                <Text style={styles.saveActionBtnText}>Save Profile Changes</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* About App */}
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>About LastBite Durgapur</Text>
            <Text style={styles.aboutBody}>
              Save great food near you! We partner with top local bakeries, cafes, and restaurants to prevent delicious food waste before closing time.
            </Text>
            <Text style={styles.versionText}>LastBite Customer • v1.0.0</Text>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ECEEE7',
  },
  closeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    ...theme.shadow.card,
  },
  closeText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#EFF1EB',
  },
  editText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  scrollContent: {
    padding: 18,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  avatarCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#FEF08A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    ...theme.shadow.card,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  userName: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  userPhone: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  userCity: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.forestGreen,
    marginTop: 2,
  },
  impactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
    marginBottom: 16,
  },
  impactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  impactTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  impactBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  impactBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F0',
  },
  statEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
    marginBottom: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 3,
  },
  switchSub: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  cardSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    marginBottom: 4,
  },
  inputField: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    color: theme.colors.textPrimary,
  },
  saveActionBtn: {
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 14,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    marginTop: 6,
    ...theme.shadow.button,
  },
  saveActionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  aboutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  aboutTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  aboutBody: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 10,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
});
