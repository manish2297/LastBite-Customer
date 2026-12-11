import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import FoodGraphic from '../../components/FoodGraphic';

export default function CustomerDropCard({ drop, onReserve, onViewStore }) {
  const categoryConfig = theme.colors.cards[drop.category] || theme.colors.cards.Bakery;
  const discountPercent = Math.round(((drop.originalPrice - drop.discountedPrice) / drop.originalPrice) * 100);

  return (
    <View style={[styles.card, { backgroundColor: categoryConfig.bg }]}>
      {/* Top Meta Row */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.storeBadge}
          activeOpacity={0.7}
          onPress={() => {
            Haptics.selectionAsync();
            onViewStore(drop.storeName);
          }}
        >
          <Text style={styles.storeName}>{drop.storeName}</Text>
          <Text style={styles.storeArrow}>›</Text>
        </TouchableOpacity>

        <View style={styles.discountPill}>
          <Text style={styles.discountText}>-{discountPercent}% OFF</Text>
        </View>
      </View>

      {/* Centerpiece Food Illustration */}
      <TouchableOpacity
        style={styles.foodCenter}
        activeOpacity={0.9}
        onPress={() => {
          Haptics.selectionAsync();
          onViewStore(drop.storeName);
        }}
      >
        <FoodGraphic type={drop.category || drop.imageType} size={118} />
      </TouchableOpacity>

      {/* Item Title & Details */}
      <View style={styles.infoContainer}>
        <Text style={styles.itemTitle} numberOfLines={1}>{drop.itemTitle}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {drop.subtitle || drop.address}
        </Text>
        <View style={styles.pickupWindowRow}>
          <Text style={styles.pickupWindowText}>🕒 Today {drop.pickupWindow || '19:00 - 20:30'}</Text>
          <Text style={styles.stockBadge}>{drop.quantityLeft} left</Text>
        </View>
      </View>

      {/* Pricing & Add to Order Button */}
      <View style={styles.footerRow}>
        <View style={styles.priceCol}>
          <Text style={styles.discountedPrice}>₹{drop.discountedPrice}</Text>
          <Text style={styles.originalPrice}>₹{drop.originalPrice}</Text>
        </View>

        <TouchableOpacity
          style={[styles.orderButton, drop.quantityLeft === 0 && styles.orderButtonDisabled]}
          activeOpacity={0.85}
          disabled={drop.quantityLeft === 0}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onReserve(drop);
          }}
        >
          <Text style={styles.orderButtonText}>
            {drop.quantityLeft === 0 ? 'Sold Out' : 'Add to order'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.borderRadius.xl,
    padding: 18,
    marginBottom: 18,
    ...theme.shadow.card,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.04)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  storeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.borderRadius.pill,
  },
  storeName: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  storeArrow: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
    fontWeight: '700',
  },
  discountPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  discountText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#EF4444',
  },
  foodCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  infoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 6,
    fontWeight: '500',
  },
  pickupWindowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickupWindowText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  stockBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceCol: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  discountedPrice: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  originalPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textDecorationLine: 'line-through',
  },
  orderButton: {
    backgroundColor: theme.colors.forestGreen,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.pill,
    ...theme.shadow.button,
  },
  orderButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
