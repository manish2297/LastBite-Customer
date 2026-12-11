import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import Svg, { Rect, Circle, Line, Path, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';
import FoodGraphic from '../../components/FoodGraphic';

const { width } = Dimensions.get('window');

export default function MapDiscoverView({ onSelectDrop }) {
  const { stores, drops } = useCustomer();
  const [selectedStore, setSelectedStore] = useState(stores[0]);

  const activeDrop = drops.find(d => d.storeName === selectedStore?.name || d.storeId === selectedStore?.id) || drops[0];

  const handlePinPress = (store) => {
    Haptics.selectionAsync();
    setSelectedStore(store);
  };

  return (
    <View style={styles.container}>
      {/* Stylized Vector Map Canvas */}
      <View style={styles.mapCanvas}>
        <Svg width="100%" height="100%" viewBox="0 0 400 480">
          {/* Base Land */}
          <Rect width="400" height="480" fill="#E8EFE9" />

          {/* Water Body / Lake */}
          <Path
            d="M 280 0 Q 340 100, 310 200 T 360 480 L 400 480 L 400 0 Z"
            fill="#CFE2FE"
          />

          {/* Parks & Green Reserves */}
          <Rect x="20" y="30" width="100" height="90" rx="16" fill="#D1FAE5" />
          <Rect x="250" y="280" width="120" height="80" rx="20" fill="#D1FAE5" />
          <Rect x="15" y="270" width="85" height="120" rx="18" fill="#D1FAE5" />

          {/* Roads / City Grid */}
          <Line x1="0" y1="140" x2="400" y2="140" stroke="#FFFFFF" strokeWidth="12" />
          <Line x1="0" y1="240" x2="400" y2="240" stroke="#FFFFFF" strokeWidth="16" />
          <Line x1="0" y1="360" x2="400" y2="360" stroke="#FFFFFF" strokeWidth="10" />

          <Line x1="130" y1="0" x2="130" y2="480" stroke="#FFFFFF" strokeWidth="14" />
          <Line x1="240" y1="0" x2="240" y2="480" stroke="#FFFFFF" strokeWidth="12" />

          {/* Avenue Bridge Line */}
          <Line x1="240" y1="240" x2="400" y2="270" stroke="#FDE68A" strokeWidth="6" />

          {/* Walking Route Dotted Line to Selected Store */}
          <Line
            x1="180"
            y1="220"
            x2={selectedStore.coordinates.x * 380}
            y2={selectedStore.coordinates.y * 420}
            stroke="#2563EB"
            strokeWidth="3"
            strokeDasharray="6, 6"
          />

          {/* User Location Blue Dot */}
          <Circle cx="180" cy="220" r="14" fill="rgba(37, 99, 235, 0.2)" />
          <Circle cx="180" cy="220" r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
        </Svg>

        {/* User Walking Distance Tag */}
        <View style={styles.walkingTag}>
          <Text style={styles.walkingText}>📍 {selectedStore.walkingTime || '12 min walk'}</Text>
        </View>

        {/* Interactive Store Pins */}
        {stores.map((store) => {
          const isSelected = selectedStore?.id === store.id;
          const leftPos = store.coordinates.x * 85 + '%';
          const topPos = store.coordinates.y * 70 + '%';

          return (
            <TouchableOpacity
              key={store.id}
              style={[
                styles.pinContainer,
                { left: leftPos, top: topPos },
                isSelected && styles.pinContainerSelected,
              ]}
              activeOpacity={0.8}
              onPress={() => handlePinPress(store)}
            >
              <View style={[styles.pinBubble, isSelected && styles.pinBubbleSelected]}>
                <Text style={[styles.pinText, isSelected && styles.pinTextSelected]}>
                  {store.pinPrice}
                </Text>
              </View>
              <View style={[styles.pinArrow, isSelected && styles.pinArrowSelected]} />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Selected Store Bottom Popup Card (from video 00:06) */}
      {activeDrop && (
        <View style={styles.popupCard}>
          <View style={styles.popupHeader}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{activeDrop.category.toUpperCase()}</Text>
            </View>
            <Text style={styles.popupTimings}>🕒 {activeDrop.pickupWindow}</Text>
          </View>

          <View style={styles.popupBody}>
            <FoodGraphic type={activeDrop.category} size={64} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.popupStoreName}>{selectedStore.name}</Text>
              <Text style={styles.popupItemTitle} numberOfLines={1}>{activeDrop.itemTitle}</Text>
              <View style={styles.popupPriceRow}>
                <Text style={styles.popupDiscountPrice}>₹{activeDrop.discountedPrice}</Text>
                <Text style={styles.popupOriginalPrice}>₹{activeDrop.originalPrice}</Text>
                <Text style={styles.popupStock}>⚡ {activeDrop.quantityLeft} left</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.orderButton}
            activeOpacity={0.85}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelectDrop(activeDrop);
            }}
          >
            <Text style={styles.orderButtonText}>
              Order • ₹{activeDrop.discountedPrice}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  mapCanvas: {
    flex: 1,
    backgroundColor: '#E8EFE9',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 24,
    marginHorizontal: 16,
    marginBottom: 10,
    ...theme.shadow.card,
  },
  walkingTag: {
    position: 'absolute',
    top: 195,
    left: 175,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    ...theme.shadow.card,
  },
  walkingText: {
    color: '#1E3A8A',
    fontSize: 11,
    fontWeight: '800',
  },
  pinContainer: {
    position: 'absolute',
    alignItems: 'center',
    transform: [{ translateX: -20 }, { translateY: -25 }],
  },
  pinContainerSelected: {
    zIndex: 99,
    transform: [{ translateX: -22 }, { translateY: -28 }, { scale: 1.15 }],
  },
  pinBubble: {
    backgroundColor: '#16A34A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...theme.shadow.card,
  },
  pinBubbleSelected: {
    backgroundColor: theme.colors.forestGreen,
    borderColor: '#FFFFFF',
  },
  pinText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  pinTextSelected: {
    color: '#FFFFFF',
  },
  pinArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 0,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#16A34A',
  },
  pinArrowSelected: {
    borderTopColor: theme.colors.forestGreen,
  },
  popupCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 24,
    padding: 16,
    ...theme.shadow.card,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  popupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  categoryBadgeText: {
    color: '#4B5563',
    fontSize: 10,
    fontWeight: '800',
  },
  popupTimings: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  popupBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  popupStoreName: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  popupItemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginVertical: 2,
  },
  popupPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 2,
  },
  popupDiscountPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  popupOriginalPrice: {
    fontSize: 12,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  popupStock: {
    fontSize: 11,
    color: theme.colors.forestGreen,
    fontWeight: '700',
    marginLeft: 'auto',
  },
  orderButton: {
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 14,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    ...theme.shadow.button,
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
