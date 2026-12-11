import React from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import FoodGraphic from '../../components/FoodGraphic';

export default function FirstBoxWaitingModal({ visible, onClose }) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Top Yellow Hero Graphic Card from video 00:10 */}
          <View style={styles.graphicBox}>
            <FoodGraphic type="bakery" size={110} />
            <Text style={styles.sparkleEmoji}>✨</Text>
          </View>

          {/* Content from video 00:10 */}
          <Text style={styles.title}>Your first box is waiting!</Text>
          <Text style={styles.subtitle}>
            Discover surprise boxes from local favorites at prices you'll love.
          </Text>

          {/* Button from video 00:10 */}
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.85}
            onPress={() => {
              Haptics.selectionAsync();
              onClose();
            }}
          >
            <Text style={styles.actionBtnText}>Time to eat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  graphicBox: {
    backgroundColor: '#FEF08A',
    width: '100%',
    height: 150,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  sparkleEmoji: {
    position: 'absolute',
    top: 14,
    right: 18,
    fontSize: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  actionBtn: {
    backgroundColor: theme.colors.forestGreen,
    width: '100%',
    paddingVertical: 16,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    ...theme.shadow.button,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
