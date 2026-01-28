
import { AppState, Order } from '../types';

/**
 * syncService handles communication with your AWS Backend (Lambda + API Gateway).
 * Replace the BASE_URL with your actual API Gateway endpoint after deployment.
 */
const API_BASE_URL = 'https://your-api-gateway-id.execute-api.region.amazonaws.com/prod';

export const syncService = {
  /**
   * Fetches the global merchant state (Menu, Settings)
   */
  async fetchGlobalState(): Promise<Partial<AppState> | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/state`);
      if (!response.ok) return null;
      return await response.json();
    } catch (e) {
      console.warn("Cloud fetch failed, using local fallback.");
      return null;
    }
  },

  /**
   * Publishes the latest Menu and Settings to the cloud.
   */
  async publishGlobalState(state: AppState): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menu: state.menu,
          settings: state.settings
        })
      });
      return response.ok;
    } catch (e) {
      console.error("Cloud publish failed:", e);
      return false;
    }
  },

  /**
   * Saves a new order to the global database.
   */
  async saveOrder(order: Order): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      return response.ok;
    } catch (e) {
      console.error("Order save failed:", e);
      return false;
    }
  },

  /**
   * Fetches order history for a specific customer by phone.
   */
  async fetchCustomerOrders(phone: string): Promise<Order[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/orders?phone=${phone}`);
      if (!response.ok) return [];
      return await response.json();
    } catch (e) {
      return [];
    }
  },

  /**
   * Updates an existing order status (Admin only).
   */
  async updateOrderStatus(orderId: string, status: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      return response.ok;
    } catch (e) {
      return false;
    }
  }
};
