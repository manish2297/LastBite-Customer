import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Modal, ScrollView, TouchableOpacity, Linking, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';
import { useCustomer } from '../CustomerContext';
import FoodGraphic from '../../components/FoodGraphic';

export default function PickupPassModal({ visible, order, onClose }) {
  const { markOrderCompleted } = useCustomer();
  const [timeLeft, setTimeLeft] = useState('1h 20 min left');

  useEffect(() => {
    if (!order) return;
    const calculateTime = () => {
      const difference = new Date(order.targetTime || Date.now() + 60 * 60000) - new Date();
      if (difference <= 0) {
        setTimeLeft('Closing soon');
        return;
      }
      const minutes = Math.floor(difference / 1000 / 60);
      const hours = Math.floor(minutes / 60);
      const remMin = minutes % 60;
      if (hours > 0) {
        setTimeLeft(`${hours}h ${remMin}m left`);
      } else {
        setTimeLeft(`${remMin} min left`);
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 10000);
    return () => clearInterval(interval);
  }, [order]);

  if (!order) return null;

  const handleDirections = () => {
    const address = encodeURIComponent(order.address);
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

  const handleCall = () => {
    if (order.phone) {
      Linking.openURL(`tel:${order.phone.replace(/\s+/g, '')}`).catch(() => {});
    }
  };

  const isCompleted = order.status === 'COMPLETED';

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
            style={styles.closeBtn}
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              onClose();
            }}
          >
            <Text style={styles.closeText}>✕ Done</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Pickup Pass</Text>
          <TouchableOpacity style={styles.callIconBtn} onPress={handleCall}>
            <Text style={{ fontSize: 18 }}>📞</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Header Title from Video (00:12 - 00:13) */}
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>Reservation Confirmed!</Text>
            <Text style={styles.subTitle}>
              Show your QR code or provide your pickup code at the store counter.
            </Text>
          </View>

          {/* Central Card with Green QR Code (from video 00:12 - 00:13) */}
          <View style={styles.qrCard}>
            <View style={styles.qrInnerFrame}>
              <QRCode
                value={order.pickupCode || '#LB-TEST'}
                size={170}
                color="#16A34A"
                backgroundColor="#FFFFFF"
              />
            </View>

            {/* Green Code Banner (video DS-48821 badge) */}
            <View style={styles.codeBanner}>
              <Text style={styles.codeBannerText}>{order.pickupCode}</Text>
            </View>

            {/* Pickup Timeline Slider (from video 00:12) */}
            <View style={styles.timelineContainer}>
              <View style={styles.timelineRow}>
                <Text style={styles.timeLabel}>19:00</Text>
                <View style={styles.timeLeftPill}>
                  <Text style={styles.timeLeftText}>{timeLeft}</Text>
                </View>
                <Text style={styles.timeLabel}>21:00</Text>
              </View>

              <View style={styles.progressBarBg}>
                <View style={styles.progressBarFill} />
                <View style={styles.progressKnob} />
              </View>
            </View>
          </View>

          {/* Order Receipt Details Card (from video 00:12) */}
          <View style={styles.receiptCard}>
            <View style={styles.receiptTop}>
              <FoodGraphic type={order.category} size={46} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.receiptItemTitle}>
                  {order.itemTitle} <Text style={{ color: theme.colors.forestGreen }}>×{order.quantity || 1}</Text>
                </Text>
                <Text style={styles.receiptAddress} numberOfLines={1}>
                  📍 {order.address}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.receiptBottomRow}>
              <View>
                <Text style={styles.paidLabel}>Paid with UPI</Text>
                {order.backendOrderId ? (
                  <Text style={{ fontSize: 10, color: '#16A34A', fontWeight: '700', marginTop: 2 }}>
                    ⚡ Cashfree Split Settled ({order.backendOrderId})
                  </Text>
                ) : null}
              </View>
              <Text style={styles.paidAmount}>₹{order.grandTotal}</Text>
            </View>
          </View>

          {/* Action Buttons from Video 00:12 */}
          <View style={styles.actionSection}>
            <TouchableOpacity
              style={styles.directionsBtn}
              activeOpacity={0.85}
              onPress={handleDirections}
            >
              <Text style={styles.directionsBtnText}>Get Directions</Text>
            </TouchableOpacity>

            {!isCompleted ? (
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.7}
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  markOrderCompleted(order.id);
                  onClose();
                }}
              >
                <Text style={styles.cancelBtnText}>I Have Collected My Box ✓</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.completedTag}>
                <Text style={styles.completedTagText}>✓ Successfully Collected</Text>
              </View>
            )}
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
  callIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadow.card,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 6,
    textAlign: 'center',
  },
  subTitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 300,
  },
  qrCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 22,
    width: '100%',
    alignItems: 'center',
    ...theme.shadow.card,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    marginBottom: 16,
  },
  qrInnerFrame: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#F3F4F0',
    marginBottom: 16,
  },
  codeBanner: {
    backgroundColor: '#22C55E',
    width: '100%',
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    ...theme.shadow.card,
  },
  codeBannerText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 2,
  },
  timelineContainer: {
    width: '100%',
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  timeLeftPill: {
    backgroundColor: '#EFF1EB',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  timeLeftText: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.forestGreen,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    position: 'relative',
    overflow: 'visible',
    justifyContent: 'center',
  },
  progressBarFill: {
    width: '55%',
    height: 8,
    backgroundColor: '#22C55E',
    borderRadius: 4,
  },
  progressKnob: {
    position: 'absolute',
    left: '53%',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#16A34A',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...theme.shadow.card,
  },
  receiptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    width: '100%',
    ...theme.shadow.card,
    borderWidth: 1,
    borderColor: '#ECEEE7',
    marginBottom: 20,
  },
  receiptTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptItemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.textPrimary,
    marginBottom: 2,
  },
  receiptAddress: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F0',
    marginVertical: 12,
  },
  receiptBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paidLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  paidAmount: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.textPrimary,
  },
  actionSection: {
    width: '100%',
    gap: 10,
  },
  directionsBtn: {
    backgroundColor: theme.colors.forestGreen,
    paddingVertical: 16,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    ...theme.shadow.button,
  },
  directionsBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  cancelBtn: {
    backgroundColor: '#EFF1EB',
    paddingVertical: 14,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: theme.colors.forestGreen,
    fontSize: 13,
    fontWeight: '800',
  },
  completedTag: {
    backgroundColor: '#DCFCE7',
    paddingVertical: 12,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
  },
  completedTagText: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '800',
  },
});
