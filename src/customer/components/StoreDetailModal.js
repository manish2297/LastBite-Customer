import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';
import FoodGraphic from '../../components/FoodGraphic';

export default function StoreDetailModal({ visible, store, onClose, onReserveDrop }) {
  const { drops } = useCustomer();
  const [quantity, setQuantity] = useState(1);

  if (!store) return null;

  const storeDrop = drops.find(d => d.storeName === store.name || d.storeId === store.id) || drops[0];
  const categoryConfig = theme.colors.cards[storeDrop?.category] || theme.colors.cards.Bakery;

  const handleCall = () => {
    if (store.phone) {
      Linking.openURL(`tel:${store.phone.replace(/\s+/g, '')}`).catch(() => {});
    }
  };

  const handleDirections = () => {
    const address = encodeURIComponent(store.address);
    const androidGeo = `geo:0,0?q=${address}`;
    const mapsWeb = `https://www.google.com/maps/search/?api=1&query=${address}`;

    Linking.canOpenURL(androidGeo).then(supported => {
      if (supported && Platform.OS === 'android') {
        Linking.openURL(androidGeo);
      } else {
        Linking.openURL(mapsWeb);
      }
    }).catch(() => {
      Linking.openURL(mapsWeb);
    });
  };

  const maxQty = Math.max(1, storeDrop?.quantityLeft || 1);

  const handleDecrement = () => {
    if (quantity > 1) {
      Haptics.selectionAsync();
      setQuantity(q => q - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < maxQty) {
      Haptics.selectionAsync();
      setQuantity(q => q + 1);
    }
  };

  const grandTotal = (storeDrop?.discountedPrice || 150) * quantity;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Top Bar matching video frame 00:07 */}
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.backBtn}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onClose();
            }}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Your Next Good Find</Text>
          <TouchableOpacity style={styles.shareBtn} activeOpacity={0.7} onPress={handleCall}>
            <Text style={{ fontSize: 18 }}>📞</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Main Hero Card in Category Pastel Color (from video 00:08) */}
          <View style={[styles.heroCard, { backgroundColor: categoryConfig.bg }]}>
            <Text style={styles.dropTitle}>{storeDrop?.itemTitle || store.name}</Text>
            
            <View style={styles.metaRow}>
              <View style={styles.dailyBadge}>
                <Text style={styles.dailyText}>🟢 Daily</Text>
              </View>
              <Text style={styles.timingBadge}>🕒 {storeDrop?.pickupWindow || store.timings}</Text>
            </View>

            {/* Food Centerpiece */}
            <View style={styles.foodCenter}>
              <FoodGraphic type={storeDrop?.category || 'bakery'} size={150} />
            </View>

            {/* Allergens Details Card (from video 00:08) */}
            <View style={styles.detailPillCard}>
              <Text style={styles.detailIcon}>🌱</Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.detailLabel}>Allergens</Text>
                <Text style={styles.detailValue}>
                  {storeDrop?.allergens || 'Wheat (gluten), milk, eggs'}
                </Text>
              </View>
            </View>

            {/* Store Address Card */}
            <View style={styles.detailPillCard}>
              <Text style={styles.detailIcon}>📍</Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.detailLabel}>Address & Pickup</Text>
                <Text style={styles.detailValue}>{store.address}</Text>
              </View>
            </View>

            {/* Direction button */}
            <TouchableOpacity
              style={styles.directionBtn}
              activeOpacity={0.8}
              onPress={handleDirections}
            >
              <Text style={styles.directionBtnText}>📍 Get Directions in Maps</Text>
            </TouchableOpacity>
          </View>

          {/* Store Bio */}
          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>About {store.name}</Text>
            <Text style={styles.aboutText}>{store.description}</Text>
            <View style={styles.hygieneBadge}>
              <Text style={styles.hygieneText}>🌿 Verified Fresh Daily Surplus Partner</Text>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Sticky Bottom Order Bar (from video 00:08 - 00:09) */}
        <View style={styles.stickyFooter}>
          <View style={styles.counterBox}>
            <TouchableOpacity
              style={[styles.counterBtn, quantity <= 1 && styles.counterBtnDisabled]}
              onPress={handleDecrement}
              disabled={quantity <= 1}
            >
              <Text style={styles.counterBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.quantityText}>{quantity}</Text>
            <TouchableOpacity
              style={[styles.counterBtn, quantity >= maxQty && styles.counterBtnDisabled]}
              onPress={handleIncrement}
              disabled={quantity >= maxQty}
            >
              <Text style={styles.counterBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.stickyOrderBtn}
            activeOpacity={0.85}
            onPress={() => {
              onClose();
              onReserveDrop({ ...storeDrop, selectedQuantity: quantity });
            }}
          >
            <Text style={styles.stickyOrderBtnText}>
              Order • ₹{grandTotal}
            </Text>
          </TouchableOpacity>
        </View>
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
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: '#ECEEE7',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  backArrow: {
    fontSize: 20,
    color: theme.colors.textPrimary,
    fontWeight: '700',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  shareBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  scrollContent: {
    padding: 16,
  },
  heroCard: {
    borderRadius: 28,
    padding: 20,
    marginBottom: 16,
    ...theme.shadow.card,
  },
  dropTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  dailyBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  dailyText: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  timingBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  foodCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  detailPillCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    ...theme.shadow.card,
  },
  detailIcon: {
    fontSize: 20,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginTop: 2,
  },
  directionBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    ...theme.shadow.card,
  },
  directionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  aboutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 19,
    color: theme.colors.textSecondary,
    marginBottom: 12,
  },
  hygieneBadge: {
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  hygieneText: {
    color: theme.colors.forestGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#ECEEE7',
    ...theme.shadow.card,
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F0',
    borderRadius: theme.borderRadius.pill,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  counterBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  counterBtnDisabled: {
    opacity: 0.4,
  },
  counterBtnText: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    paddingHorizontal: 14,
  },
  stickyOrderBtn: {
    flex: 1,
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 15,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    ...theme.shadow.button,
  },
  stickyOrderBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});
