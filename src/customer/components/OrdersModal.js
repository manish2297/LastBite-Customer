import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';
import FoodGraphic from '../../components/FoodGraphic';

export default function OrdersModal({ visible, onClose, onSelectOrder }) {
  const { activeOrders, pastOrders } = useCustomer();
  const [activeTab, setActiveTab] = useState('active');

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
          <Text style={styles.navTitle}>My Orders</Text>
          <View style={{ width: 50 }} />
        </View>

        {/* Tab Switcher Pills */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'active' && styles.tabItemActive]}
            onPress={() => {
              Haptics.selectionAsync();
              setActiveTab('active');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
              Active Pickups ({activeOrders.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'history' && styles.tabItemActive]}
            onPress={() => {
              Haptics.selectionAsync();
              setActiveTab('history');
            }}
          >
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
              Past Orders ({pastOrders.length})
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {activeTab === 'active' ? (
            activeOrders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <FoodGraphic type="bakery" size={90} />
                <Text style={styles.emptyTitle}>No Active Pickups</Text>
                <Text style={styles.emptySub}>
                  Reserve a surprise box from local bakeries and restaurants to see your pickup passes here!
                </Text>
              </View>
            ) : (
              activeOrders.map(order => (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderTopRow}>
                    <FoodGraphic type={order.category} size={48} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.storeName}>{order.storeName}</Text>
                      <Text style={styles.orderItemTitle}>{order.itemTitle}</Text>
                      <Text style={styles.orderAddress} numberOfLines={1}>📍 {order.address}</Text>
                    </View>
                    <View style={styles.codePill}>
                      <Text style={styles.codePillText}>{order.pickupCode}</Text>
                    </View>
                  </View>

                  <View style={styles.orderFooter}>
                    <Text style={styles.paidText}>Paid: ₹{order.grandTotal}</Text>
                    <TouchableOpacity
                      style={styles.viewPassBtn}
                      activeOpacity={0.85}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onSelectOrder(order);
                      }}
                    >
                      <Text style={styles.viewPassBtnText}>View QR Pass ›</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )
          ) : (
            pastOrders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <FoodGraphic type="meals" size={90} />
                <Text style={styles.emptyTitle}>No Past Rescues Yet</Text>
                <Text style={styles.emptySub}>
                  Every meal you rescue helps prevent food waste and reduce emissions.
                </Text>
              </View>
            ) : (
              pastOrders.map(order => (
                <View key={order.id} style={[styles.orderCard, { opacity: 0.9 }]}>
                  <View style={styles.orderTopRow}>
                    <FoodGraphic type={order.category} size={44} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.storeName}>{order.storeName}</Text>
                      <Text style={styles.orderItemTitle}>{order.itemTitle}</Text>
                      <Text style={styles.collectedBadgeText}>✓ Collected</Text>
                    </View>
                  </View>

                  <View style={styles.orderFooter}>
                    <Text style={styles.paidText}>Paid: ₹{order.grandTotal}</Text>
                    <TouchableOpacity
                      style={styles.viewReceiptBtn}
                      activeOpacity={0.8}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onSelectOrder(order);
                      }}
                    >
                      <Text style={styles.viewReceiptBtnText}>View Pass</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )
          )}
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
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    gap: 8,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tabItemActive: {
    backgroundColor: theme.colors.forestGreen,
    borderColor: theme.colors.forestGreen,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginTop: 16,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
    marginBottom: 12,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storeName: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  orderItemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginTop: 1,
    marginBottom: 2,
  },
  orderAddress: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  codePill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  codePillText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#15803D',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F0',
  },
  paidText: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  viewPassBtn: {
    backgroundColor: theme.colors.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  viewPassBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  collectedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  viewReceiptBtn: {
    backgroundColor: '#F3F4F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  viewReceiptBtnText: {
    color: '#4B5563',
    fontSize: 12,
    fontWeight: '700',
  },
});
