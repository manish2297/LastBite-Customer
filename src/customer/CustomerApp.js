import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, RefreshControl, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { theme } from '../theme';
import { CustomerProvider, useCustomer } from './CustomerContext';
import CustomerHeader from './components/CustomerHeader';
import CustomerDropCard from './components/CustomerDropCard';
import MapDiscoverView from './components/MapDiscoverView';
import StoreDetailModal from './components/StoreDetailModal';
import CheckoutModal from './components/CheckoutModal';
import PickupPassModal from './components/PickupPassModal';
import OrdersModal from './components/OrdersModal';
import ProfileModal from './components/ProfileModal';
import FirstBoxWaitingModal from './components/FirstBoxWaitingModal';
import Toast from '../components/Toast';

function CustomerMainScreen() {
  const {
    filteredDrops,
    stores,
    activeFilter,
    setActiveFilter,
    activeOrders,
    placeOrder,
    syncLiveDrops,
  } = useCustomer();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMapView, setIsMapView] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  // Modals
  const [selectedDropForCheckout, setSelectedDropForCheckout] = useState(null);
  const [selectedStoreForModal, setSelectedStoreForModal] = useState(null);
  const [viewingOrderPass, setViewingOrderPass] = useState(null);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showFirstBoxModal, setShowFirstBoxModal] = useState(false);

  // Active Bottom Tab: 'home' | 'map' | 'orders' | 'profile'
  const [activeTab, setActiveTab] = useState('home');

  const onRefresh = async () => {
    setRefreshing(true);
    Haptics.selectionAsync();
    try {
      await syncLiveDrops();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setToastMsg('⚡ Feed updated with fresh surplus drops!');
    } catch (e) {
      console.warn('Pull-to-refresh sync error:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleOpenStore = (storeName) => {
    const storeObj = stores.find(s => s.name === storeName) || stores[0];
    setSelectedStoreForModal(storeObj);
  };

  const handleConfirmReservation = async (orderPayload) => {
    const createdOrder = await placeOrder(orderPayload);
    setSelectedDropForCheckout(null);
    setViewingOrderPass(createdOrder);
    setToastMsg('🎉 Box Reserved! Show your QR code at the counter.');
  };

  // Search filter
  const displayedDrops = filteredDrops.filter(drop => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      drop.itemTitle.toLowerCase().includes(query) ||
      drop.storeName.toLowerCase().includes(query) ||
      drop.category.toLowerCase().includes(query)
    );
  });

  const latestActiveOrder = activeOrders[0];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      <Toast message={toastMsg} onHide={() => setToastMsg(null)} />

      {/* Header from Video */}
      <CustomerHeader
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isMapView={isMapView}
        onToggleMapView={() => setIsMapView(!isMapView)}
        onOpenOrders={() => setShowOrdersModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Main Content: Map Discover OR Feed Cards */}
      {isMapView ? (
        <MapDiscoverView
          onSelectDrop={(d) => setSelectedDropForCheckout(d)}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={theme.colors.forestGreen}
              colors={[theme.colors.forestGreen]}
            />
          }
        >
          {displayedDrops.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={{ fontSize: 44, marginBottom: 12 }}>🔍</Text>
              <Text style={styles.emptyTitle}>No matching drops</Text>
              <Text style={styles.emptySub}>
                Try selecting another category or check back in the evening during peak drop hours!
              </Text>
            </View>
          ) : (
            displayedDrops.map(drop => (
              <CustomerDropCard
                key={drop.id}
                drop={drop}
                onReserve={(d) => setSelectedDropForCheckout(d)}
                onViewStore={(name) => handleOpenStore(name)}
              />
            ))
          )}

          <View style={{ height: latestActiveOrder ? 140 : 80 }} />
        </ScrollView>
      )}

      {/* Floating Active Pickup Pass Banner (matching video 00:12) */}
      {latestActiveOrder && (
        <TouchableOpacity
          style={styles.floatingOrderBanner}
          activeOpacity={0.9}
          onPress={() => {
            Haptics.selectionAsync();
            setViewingOrderPass(latestActiveOrder);
          }}
        >
          <View style={styles.floatingIconBox}>
            <Text style={{ fontSize: 22 }}>🥡</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.floatingLabel}>ACTIVE PICKUP PASS</Text>
            <Text style={styles.floatingStore} numberOfLines={1}>
              {latestActiveOrder.storeName}
            </Text>
            <Text style={styles.floatingCode}>Code: {latestActiveOrder.pickupCode}</Text>
          </View>
          <View style={styles.viewQrBtn}>
            <Text style={styles.viewQrBtnText}>View QR ›</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Bottom Navigation Bar from Video (00:00, 00:02) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setIsMapView(false);
            setActiveTab('home');
          }}
        >
          <Text style={[styles.navEmoji, !isMapView && activeTab === 'home' && styles.navEmojiActive]}>
            🏠
          </Text>
          <Text style={[styles.navLabel, !isMapView && activeTab === 'home' && styles.navLabelActive]}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setIsMapView(true);
            setActiveTab('map');
          }}
        >
          <Text style={[styles.navEmoji, isMapView && styles.navEmojiActive]}>
            🗺️
          </Text>
          <Text style={[styles.navLabel, isMapView && styles.navLabelActive]}>
            Discover
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setShowOrdersModal(true);
          }}
        >
          <Text style={styles.navEmoji}>🥡</Text>
          <Text style={styles.navLabel}>Orders</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => {
            Haptics.selectionAsync();
            setShowProfileModal(true);
          }}
        >
          <Text style={styles.navEmoji}>👤</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <StoreDetailModal
        visible={Boolean(selectedStoreForModal)}
        store={selectedStoreForModal}
        onClose={() => setSelectedStoreForModal(null)}
        onReserveDrop={(d) => setSelectedDropForCheckout(d)}
      />

      <CheckoutModal
        visible={Boolean(selectedDropForCheckout)}
        drop={selectedDropForCheckout}
        onClose={() => setSelectedDropForCheckout(null)}
        onConfirmOrder={handleConfirmReservation}
      />

      <PickupPassModal
        visible={Boolean(viewingOrderPass)}
        order={viewingOrderPass}
        onClose={() => setViewingOrderPass(null)}
      />

      <OrdersModal
        visible={showOrdersModal}
        onClose={() => setShowOrdersModal(false)}
        onSelectOrder={(ord) => {
          setShowOrdersModal(false);
          setViewingOrderPass(ord);
        }}
      />

      <ProfileModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onSaveSuccess={() => setToastMsg('✅ Profile updated!')}
      />

      <FirstBoxWaitingModal
        visible={showFirstBoxModal}
        onClose={() => setShowFirstBoxModal(false)}
      />
    </SafeAreaView>
  );
}

export default function CustomerApp() {
  return (
    <CustomerProvider>
      <CustomerMainScreen />
    </CustomerProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  feedContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  floatingOrderBanner: {
    position: 'absolute',
    bottom: 74,
    left: 16,
    right: 16,
    backgroundColor: '#1E5631',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    ...theme.shadow.button,
  },
  floatingIconBox: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingLabel: {
    color: '#86EFAC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  floatingStore: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  floatingCode: {
    color: '#DCFCE7',
    fontSize: 11,
    fontWeight: '700',
  },
  viewQrBtn: {
    backgroundColor: '#22C55E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  viewQrBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#ECEEE7',
    ...theme.shadow.card,
  },
  navItem: {
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  navEmoji: {
    fontSize: 20,
    opacity: 0.5,
  },
  navEmojiActive: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    marginTop: 2,
  },
  navLabelActive: {
    color: theme.colors.forestGreen,
    fontWeight: '800',
  },
});
