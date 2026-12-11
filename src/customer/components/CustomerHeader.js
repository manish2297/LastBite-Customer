import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';

const CATEGORIES = ['All', 'Bakery', 'Meals', 'Veg', 'Pasta', 'Dessert'];

export default function CustomerHeader({
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  isMapView,
  onToggleMapView,
  onOpenOrders,
  onOpenProfile,
}) {
  const { activeOrders } = useCustomer();

  return (
    <View style={styles.container}>
      {/* Top Location & Actions Row */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.locationPill}
          activeOpacity={0.7}
          onPress={() => {
            Haptics.selectionAsync();
            onOpenProfile();
          }}
        >
          <Text style={styles.locationPin}>📍</Text>
          <Text style={styles.locationText}>City Centre, Durgapur</Text>
          <Text style={styles.locationArrow}>⌄</Text>
        </TouchableOpacity>

        <View style={styles.topActionButtons}>
          {/* Map / List View Toggle Button (from video 00:00 - 00:06) */}
          <TouchableOpacity
            style={[styles.iconButton, isMapView && styles.iconButtonActive]}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onToggleMapView();
            }}
          >
            <Text style={styles.iconEmoji}>{isMapView ? '📋' : '🗺️'}</Text>
          </TouchableOpacity>

          {/* Orders / Pickup Passes Button */}
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onOpenOrders();
            }}
          >
            <Text style={styles.iconEmoji}>🥡</Text>
            {activeOrders.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{activeOrders.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Headline from Video (00:00 - 00:02) */}
      <View style={styles.headlineContainer}>
        <Text style={styles.headlineTop}>Save Great Food</Text>
        <View style={styles.headlinBottomRow}>
          <Text style={styles.headlineBottom}>Near </Text>
          <Text style={styles.headlineEmoji}>😋</Text>
          <Text style={styles.headlineBottom}> You</Text>
        </View>
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a place or dish..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={onSearchChange}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => onSearchChange('')}>
            <Text style={{ color: '#9CA3AF', fontSize: 16 }}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Category Pills (from video 00:01) */}
      <View style={styles.categoryScrollContainer}>
        {CATEGORIES.map(category => {
          const isSelected = activeFilter === category;
          return (
            <TouchableOpacity
              key={category}
              style={[styles.categoryPill, isSelected && styles.categoryPillActive]}
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync();
                onSelectFilter(category);
              }}
            >
              <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                {category}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: theme.colors.background,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...theme.shadow.card,
  },
  locationPin: {
    fontSize: 14,
    marginRight: 6,
  },
  locationText: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  locationArrow: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 6,
    marginTop: -2,
  },
  topActionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
    ...theme.shadow.card,
  },
  iconButtonActive: {
    backgroundColor: '#DCFCE7',
    borderColor: theme.colors.accentGreen,
  },
  iconEmoji: {
    fontSize: 18,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: theme.colors.forestGreen,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  headlineContainer: {
    marginBottom: 16,
  },
  headlineTop: {
    fontSize: 32,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  headlinBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headlineBottom: {
    fontSize: 32,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  headlineEmoji: {
    fontSize: 28,
    marginHorizontal: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 14,
    ...theme.shadow.card,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  categoryScrollContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryPillActive: {
    backgroundColor: theme.colors.forestGreen,
    borderColor: theme.colors.forestGreen,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
});
