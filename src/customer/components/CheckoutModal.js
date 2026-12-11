import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import FoodGraphic from '../../components/FoodGraphic';

export default function CheckoutModal({ visible, drop, onClose, onConfirmOrder }) {
  const [quantity, setQuantity] = useState(drop?.selectedQuantity || 1);
  const [specialNote, setSpecialNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  if (!drop) return null;

  const maxQty = Math.max(1, drop.quantityLeft || 1);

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

  const itemTotal = drop.discountedPrice * quantity;
  const originalTotal = drop.originalPrice * quantity;
  const savings = originalTotal - itemTotal;
  const platformFee = 10;
  const grandTotal = itemTotal + platformFee;

  const handlePay = async () => {
    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await onConfirmOrder({
        drop,
        quantity,
        specialNote,
        paymentMethod,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      console.warn('Checkout error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Top Navbar */}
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
          <Text style={styles.navTitle}>Review Order</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Order Item Card */}
          <View style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <FoodGraphic type={drop.category} size={64} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.storeName}>{drop.storeName}</Text>
                <Text style={styles.itemTitle}>{drop.itemTitle}</Text>
                <Text style={styles.pickupWindow}>🕒 Pickup: Today {drop.pickupWindow}</Text>
              </View>
            </View>

            {/* Quantity Selector Pill */}
            <View style={styles.quantityRow}>
              <Text style={styles.quantityLabel}>Quantity</Text>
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
            </View>
          </View>

          {/* Savings Highlight Banner */}
          <View style={styles.savingsBanner}>
            <Text style={styles.savingsIcon}>🎉</Text>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.savingsTitle}>You are saving ₹{savings}!</Text>
              <Text style={styles.savingsSub}>
                Fresh daily surplus from {drop.storeName}
              </Text>
            </View>
          </View>

          {/* Payment Method Selector */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>PAYMENT METHOD</Text>
            <View style={styles.payOptionsRow}>
              <TouchableOpacity
                style={[styles.payOption, paymentMethod === 'UPI' && styles.payOptionActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setPaymentMethod('UPI');
                }}
              >
                <Text style={styles.payEmoji}>⚡</Text>
                <View>
                  <Text style={styles.payTitle}>UPI Instant</Text>
                  <Text style={styles.paySub}>GPay, PhonePe, Paytm</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.payOption, paymentMethod === 'COD' && styles.payOptionActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setPaymentMethod('COD');
                }}
              >
                <Text style={styles.payEmoji}>💵</Text>
                <View>
                  <Text style={styles.payTitle}>Pay at Counter</Text>
                  <Text style={styles.paySub}>Cash or UPI on pickup</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Special Kitchen Note */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>NOTE FOR STORE (OPTIONAL)</Text>
            <TextInput
              style={styles.inputField}
              placeholder="e.g. Arriving around 8 PM"
              placeholderTextColor="#9CA3AF"
              value={specialNote}
              onChangeText={setSpecialNote}
            />
          </View>

          {/* Bill Summary */}
          <View style={styles.card}>
            <Text style={styles.cardHeader}>BILL DETAILS</Text>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total ({quantity} {quantity === 1 ? 'box' : 'boxes'})</Text>
              <Text style={styles.billValue}>₹{itemTotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Surplus Rescue Fee</Text>
              <Text style={styles.billValue}>₹{platformFee}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billDiscountLabel}>Total Discount</Text>
              <Text style={styles.billDiscountValue}>-₹{savings}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.billRow}>
              <Text style={styles.totalLabel}>To Pay</Text>
              <Text style={styles.totalValue}>₹{grandTotal}</Text>
            </View>
          </View>

          {/* Cashfree Split Settlement Transparency */}
          <View style={styles.splitCard}>
            <View style={styles.splitHeaderRow}>
              <Text style={styles.splitBadge}>⚡ CASHFREE EASY SPLIT</Text>
              <Text style={styles.splitVerified}>Direct Settlement</Text>
            </View>
            <Text style={styles.splitDesc}>
              Automated multi-party split powered by Cashfree Payments:
            </Text>
            <View style={styles.splitRow}>
              <Text style={styles.splitLabel}>🏪 {drop.storeName} (85%)</Text>
              <Text style={styles.splitValue}>₹{Math.round(grandTotal * 0.85)}</Text>
            </View>
            <View style={styles.splitRow}>
              <Text style={styles.splitLabel}>🌱 LastBite Platform Fee (15%)</Text>
              <Text style={styles.splitValue}>₹{grandTotal - Math.round(grandTotal * 0.85)}</Text>
            </View>
          </View>

          {/* Pay Button */}
          <TouchableOpacity
            style={[styles.payButton, isProcessing && styles.payButtonDisabled]}
            activeOpacity={0.85}
            onPress={handlePay}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.payButtonText}>
                {paymentMethod === 'UPI' ? `Pay ₹${grandTotal} with UPI` : `Confirm Order (₹${grandTotal})`}
              </Text>
            )}
          </TouchableOpacity>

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
  scrollContent: {
    padding: 18,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    ...theme.shadow.card,
    marginBottom: 14,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storeName: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginTop: 2,
    marginBottom: 4,
  },
  pickupWindow: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.forestGreen,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F0',
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F0',
    borderRadius: theme.borderRadius.pill,
    padding: 3,
  },
  counterBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  counterBtnDisabled: {
    opacity: 0.3,
  },
  counterBtnText: {
    fontSize: 18,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  quantityText: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    paddingHorizontal: 14,
  },
  savingsBanner: {
    backgroundColor: '#DCFCE7',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  savingsIcon: {
    fontSize: 24,
  },
  savingsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#15803D',
  },
  savingsSub: {
    fontSize: 12,
    color: '#166534',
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
  cardHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  payOptionsRow: {
    gap: 8,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  payOptionActive: {
    borderColor: theme.colors.forestGreen,
    backgroundColor: '#F0FDF4',
  },
  payEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  payTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  paySub: {
    fontSize: 11,
    color: '#6B7280',
  },
  inputField: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    color: theme.colors.textPrimary,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  billValue: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  billDiscountLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.forestGreen,
  },
  billDiscountValue: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F0',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.textPrimary,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  splitCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  splitHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  splitBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#16A34A',
    letterSpacing: 0.5,
  },
  splitVerified: {
    fontSize: 11,
    fontWeight: '600',
    color: '#15803D',
  },
  splitDesc: {
    fontSize: 12,
    color: '#4B5563',
    marginBottom: 8,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  splitLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  splitValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#16A34A',
  },
  payButton: {
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    ...theme.shadow.button,
    marginTop: 6,
  },
  payButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
});
