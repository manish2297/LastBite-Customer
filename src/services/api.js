// LastBite Customer API Service
// Connecting to local LastBiteBackend

export const API_KEY = 'your_super_secret_random_string_12345';

// Candidate endpoints:
// 1. localhost (works with adb reverse tcp:3000 tcp:3000)
// 2. Wi-Fi LAN IP (works directly from real device over Wi-Fi)
// 3. 10.0.2.2 (standard Android emulator loopback alias)
const ENDPOINTS = [
  'https://lastbitebackend.fly.dev/api',
  'http://localhost:3000/api',
  'http://192.168.137.92:3000/api',
  'http://10.0.2.2:3000/api',
];

let cachedWorkingUrl = null;

async function getWorkingBaseUrl() {
  if (cachedWorkingUrl) return cachedWorkingUrl;

  for (const url of ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      const res = await fetch(`${url}/drops`, {
        headers: { 'x-api-key': API_KEY },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        cachedWorkingUrl = url;
        console.log(`[Customer API] Successfully connected to backend at: ${url}`);
        return url;
      }
    } catch {
      // try next candidate
    }
  }

  // Fallback to first
  return ENDPOINTS[0];
}

/**
 * Fetch live active drops from backend SQLite database
 */
export async function fetchLiveDrops() {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/drops`, {
      headers: {
        'x-api-key': API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch drops: ${response.status}`);
    }

    const data = await response.json();
    
    // Normalize backend SQLite rows (Id, StoreName, ItemTitle, etc.) to app format
    return data.map(item => ({
      id: `backend_${item.Id}`,
      backendId: item.Id,
      storeName: item.StoreName,
      address: item.Address || 'Shoppers Alley, City Centre, Durgapur',
      itemTitle: item.ItemTitle,
      subtitle: item.StoreName ? `Surplus deal from ${item.StoreName}` : 'Fresh surplus box',
      originalPrice: item.OriginalPrice,
      discountedPrice: item.DiscountedPrice,
      quantityLeft: item.QuantityLeft,
      category: item.Category || 'Bakery',
      targetTime: item.TargetTime,
      pickupWindow: 'Today evening',
      foodEmoji: item.Category === 'Bakery' ? '🥐' : item.Category === 'Veg' ? '🥗' : item.Category === 'Meals' ? '🍱' : '🍲',
      rating: 4.8,
      reviewsCount: 120,
      isLiveBackend: true,
    }));
  } catch (error) {
    console.warn('API Error in fetchLiveDrops (falling back to local mock):', error.message);
    return null;
  }
}

/**
 * Update stock count for a backend drop
 */
export async function updateDropStockInBackend(backendId, quantityLeft) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/drops/${backendId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({ quantityLeft }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update stock: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('API Error in updateDropStockInBackend:', error.message);
  }
}

/**
 * Create a new order with Cashfree Split Payment on backend
 */
export async function createSplitOrderOnBackend({
  dropId,
  customerId,
  customerName,
  customerPhone,
  customerEmail,
  storeName,
  itemTitle,
  discountedPrice,
  originalPrice,
  category,
}) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/orders/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        dropId,
        customerId,
        customerName,
        customerPhone,
        customerEmail,
        storeName,
        itemTitle,
        discountedPrice,
        originalPrice,
        category,
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.error || `Failed to create order (${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.warn('API Error in createSplitOrderOnBackend:', error.message);
    throw error;
  }
}

/**
 * Fetch status of an order and its Cashfree splits
 */
export async function fetchOrderStatusFromBackend(orderId) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/orders/${orderId}`, {
      headers: {
        'x-api-key': API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Order status fetch failed (${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.warn('API Error in fetchOrderStatusFromBackend:', error.message);
    return null;
  }
}

/**
 * Simulate payment completion for local test & demo
 */
export async function simulatePaymentOnBackend(orderId) {
  try {
    const baseUrl = await getWorkingBaseUrl();
    const response = await fetch(`${baseUrl}/orders/${orderId}/simulate-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Simulation failed (${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.warn('API Error in simulatePaymentOnBackend:', error.message);
    throw error;
  }
}
