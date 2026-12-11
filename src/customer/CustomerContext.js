import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_DROPS, INITIAL_STORES } from '../data/mockDrops';
import {
  fetchLiveDrops,
  updateDropStockInBackend,
  createSplitOrderOnBackend,
  fetchOrderStatusFromBackend,
  simulatePaymentOnBackend,
} from '../services/api';

const CustomerContext = createContext();

const PROFILE_KEY = '@lastbite_customer_profile';
const ORDERS_KEY = '@lastbite_customer_orders';

const DEFAULT_PROFILE = {
  name: 'Anirban Das',
  phone: '+91 98320 12345',
  email: 'anirban@durgapur.dev',
  locality: 'City Centre, Durgapur',
  vegOnly: false,
  mealsSavedCount: 5,
  moneySavedTotal: 1250,
  co2SavedKg: 2.8,
};

export function CustomerProvider({ children }) {
  const [drops, setDrops] = useState(INITIAL_DROPS);
  const [stores, setStores] = useState(INITIAL_STORES);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedStore, setSelectedStore] = useState(null);
  const [selectedDrop, setSelectedDrop] = useState(null);
  const [activePickupPass, setActivePickupPass] = useState(null);

  // Load persisted profile and orders on mount
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const storedProfile = await AsyncStorage.getItem(PROFILE_KEY);
        if (storedProfile) {
          setProfile(JSON.parse(storedProfile));
        }

        const storedOrders = await AsyncStorage.getItem(ORDERS_KEY);
        if (storedOrders) {
          const parsed = JSON.parse(storedOrders);
          setOrders(parsed);
          // If there is an active order, set the active pickup pass
          const latestActive = parsed.find(o => o.status === 'RESERVED' || o.status === 'READY');
          if (latestActive) {
            setActivePickupPass(latestActive);
          }
        }
      } catch (err) {
        console.error('Error loading customer storage data', err);
      }
    };

    loadSavedData();
  }, []);

  // Sync live flash drops from SQLite backend
  const syncLiveDrops = useCallback(async () => {
    try {
      const live = await fetchLiveDrops();
      if (live && live.length > 0) {
        setDrops(prev => {
          const liveIds = new Set(live.map(d => d.backendId));
          const existingMock = prev.filter(d => !d.backendId && !liveIds.has(d.id));
          return [...live, ...existingMock];
        });
        return live;
      }
    } catch (e) {
      console.warn('Live drops sync error:', e);
    }
  }, []);

  // Auto-sync drops every 3 seconds so merchant drops show up in real time!
  useEffect(() => {
    syncLiveDrops();
    const interval = setInterval(syncLiveDrops, 3000);
    return () => clearInterval(interval);
  }, [syncLiveDrops]);

  // Save profile changes
  const updateProfile = async (newProfile) => {
    try {
      const merged = { ...profile, ...newProfile };
      setProfile(merged);
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
    } catch (e) {
      console.error('Failed saving profile', e);
    }
  };

  // Place a new reservation order with Cashfree Split Payments
  const placeOrder = async ({ drop, quantity = 1, specialNote = '', paymentMethod = 'UPI' }) => {
    const store = stores.find(s => s.name === drop.storeName) || {
      address: drop.address,
      phone: '+91 98765 43210',
    };

    const savingsPerUnit = drop.originalPrice - drop.discountedPrice;
    const totalSavings = savingsPerUnit * quantity;
    const itemTotal = drop.discountedPrice * quantity;
    const platformFee = 10;
    const grandTotal = itemTotal + platformFee;

    let backendOrderInfo = null;
    let splitBreakdown = {
      platformCommission: Number((grandTotal * 0.15).toFixed(2)),
      merchantAmount: Number((grandTotal * 0.85).toFixed(2)),
      vendorId: `vendor_${drop.storeName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
    };

    try {
      // Connect to Cashfree Split Payment Order API on backend
      const cfResult = await createSplitOrderOnBackend({
        dropId: drop.backendId || drop.id,
        customerId: profile.phone?.replace(/[^0-9]/g, '') || 'cust_101',
        customerName: profile.name || 'LastBite Customer',
        customerPhone: profile.phone?.replace(/[^0-9]/g, '') || '9876543210',
        customerEmail: profile.email || 'customer@lastbite.in',
        storeName: drop.storeName,
        itemTitle: drop.itemTitle,
        discountedPrice: grandTotal,
        originalPrice: drop.originalPrice * quantity,
        category: drop.category,
      });

      if (cfResult && cfResult.orderId) {
        backendOrderInfo = cfResult;
        if (cfResult.splitBreakdown) {
          splitBreakdown = cfResult.splitBreakdown;
        }

        // Simulate or confirm payment on backend to trigger webhook logic
        try {
          await simulatePaymentOnBackend(cfResult.orderId);
          console.log('[Customer App] Cashfree Payment simulated & settled for order:', cfResult.orderId);
        } catch (simErr) {
          console.log('[Customer App] Live webhook flow active, awaiting gateway:', simErr.message);
        }
      }
    } catch (apiErr) {
      console.warn('[Customer App] Backend order creation fallback to local:', apiErr.message);
    }

    const newOrder = {
      id: backendOrderInfo?.orderId || 'ord_' + Date.now(),
      backendOrderId: backendOrderInfo?.orderId || null,
      paymentSessionId: backendOrderInfo?.paymentSessionId || null,
      splitBreakdown,
      dropId: drop.id,
      storeName: drop.storeName,
      address: store.address || drop.address,
      phone: store.phone || '+91 98765 43210',
      itemTitle: drop.itemTitle,
      category: drop.category,
      quantity,
      pricePerUnit: drop.discountedPrice,
      originalPricePerUnit: drop.originalPrice,
      grandTotal,
      totalSavings,
      pickupCode: '#LB-' + Math.floor(1000 + Math.random() * 9000),
      status: 'RESERVED', // RESERVED -> READY -> COMPLETED
      paymentStatus: 'PAID',
      createdAt: new Date().toISOString(),
      targetTime: drop.targetTime,
      specialNote,
      paymentMethod,
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    setActivePickupPass(newOrder);

    // Update drop inventory locally
    let targetBackendId = drop.backendId;
    let newQuantity = 0;
    setDrops(prev => prev.map(d => {
      if (d.id === drop.id) {
        newQuantity = Math.max(0, d.quantityLeft - quantity);
        return { ...d, quantityLeft: newQuantity };
      }
      return d;
    }));

    if (targetBackendId) {
      updateDropStockInBackend(targetBackendId, newQuantity);
    }

    // Refresh live drops from SQLite backend
    syncLiveDrops();

    // Update customer stats
    const updatedProfile = {
      ...profile,
      mealsSavedCount: (profile.mealsSavedCount || 0) + quantity,
      moneySavedTotal: (profile.moneySavedTotal || 0) + totalSavings,
      co2SavedKg: parseFloat(((profile.co2SavedKg || 0) + quantity * 0.5).toFixed(1)),
    };
    setProfile(updatedProfile);

    try {
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updatedProfile));
    } catch (e) {
      console.error('Failed to persist order', e);
    }

    return newOrder;
  };

  // Mark an order as completed / picked up
  const markOrderCompleted = async (orderId) => {
    const updatedOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return { ...ord, status: 'COMPLETED', completedAt: new Date().toISOString() };
      }
      return ord;
    });
    setOrders(updatedOrders);

    if (activePickupPass?.id === orderId) {
      const nextActive = updatedOrders.find(o => o.status === 'RESERVED' || o.status === 'READY');
      setActivePickupPass(nextActive || null);
    }

    try {
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
    } catch (e) {
      console.error(e);
    }
  };

  // Filter drops based on active filter and veg-only preference
  const filteredDrops = drops.filter(drop => {
    if (profile.vegOnly && drop.category === 'Non-Veg') {
      return false;
    }
    if (activeFilter === 'All') return true;
    return drop.category === activeFilter;
  });

  const activeOrders = orders.filter(o => o.status === 'RESERVED' || o.status === 'READY');
  const pastOrders = orders.filter(o => o.status === 'COMPLETED' || o.status === 'CANCELLED');

  return (
    <CustomerContext.Provider
      value={{
        drops,
        setDrops,
        stores,
        orders,
        activeOrders,
        pastOrders,
        profile,
        updateProfile,
        activeFilter,
        setActiveFilter,
        filteredDrops,
        selectedStore,
        setSelectedStore,
        selectedDrop,
        setSelectedDrop,
        activePickupPass,
        setActivePickupPass,
        placeOrder,
        markOrderCompleted,
        syncLiveDrops,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return ctx;
}
