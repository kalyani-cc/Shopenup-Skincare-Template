

import { sdk } from '@lib/config';
import { getAuthHeaders } from '@lib/shopenup/cookies';

export interface SMSNotificationData {
  phone: string;
  template: string;
  data: Record<string, unknown>;
}

export interface OrderSMSData {
  order_id: string;
  customer_name?: string;
  total_amount?: number;
  currency?: string;
  estimated_delivery?: string;
  tracking_number?: string;
}

/**
 * Frontend SMS service for sending notifications
 * This service integrates with the existing Twilio backend through subscribers
 */
export class SMSService {
  private static instance: SMSService;

  private constructor() {
    // Using SDK client from config
  }

  /**
   * Get complete headers including auth and publishable API key
   */
  private async getCompleteHeaders(): Promise<Record<string, string>> {
    const authHeaders = await getAuthHeaders();
    const publishableKey = process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || 'pk_3e9b082e118c4443b3303a781b508d981256db0c0d896043f13eaad79487937c';

    const headers = {
      ...authHeaders,
      'x-publishable-api-key': publishableKey,
      'Content-Type': 'application/json',
    };


    return headers;
  }

  /**
   * Test method to verify headers generation
   */
  async testHeaders(): Promise<Record<string, string>> {
    return await this.getCompleteHeaders();
  }

  public static getInstance(): SMSService {
    if (!SMSService.instance) {
      SMSService.instance = new SMSService();
    }
    return SMSService.instance;
  }

  /**
   * Send SMS notification using the backend Twilio service
   * This will trigger the subscriber system
   */
  async sendSMS(notification: SMSNotificationData): Promise<boolean> {
    try {
      // Use local API for development or testing
      try {
        const response = await fetch('/api/send-sms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: notification.phone,
            template: notification.template,
            data: notification.data,
            channel: 'sms'
          }),
        });

        if (!response.ok) {
          // Log warning but don't crash proper flow
          console.warn('Local SMS dev endpoint failed or not configured');
          return false;
        }

        await response.json();
        return true;
      } catch (localError) {
        console.warn('Error sending local development SMS:', localError);
        return false;
      }
    } catch (error) {
      console.error('Error in SMS service:', error);
      return false;
    }
  }

  /**
   * Send order confirmation SMS through subscriber system
   * This is the main method that will be called after order placement
   */
  async sendOrderConfirmationSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    try {
      // The backend handles order confirmation SMS via the 'order.placed' event subscriber.
      // We don't need to manually trigger an API call here.

      return this.sendSMS({
        phone,
        template: 'order-confirmation-sms',
        data: { ...orderData } as Record<string, unknown>
      });
    } catch (error) {
      console.error('Error sending order confirmation SMS:', error);
      return false;
    }
  }

  /**
   * Send order shipped SMS
   */
  async sendOrderShippedSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    return this.sendSMS({
      phone,
      template: 'order-shipped-sms',
      data: { ...orderData } as Record<string, unknown>
    });
  }

  /**
   * Send order delivered SMS
   */
  async sendOrderDeliveredSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    return this.sendSMS({
      phone,
      template: 'order-delivered-sms',
      data: { ...orderData } as Record<string, unknown>
    });
  }

  /**
   * Send order cancelled SMS
   */
  async sendOrderCancelledSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    return this.sendSMS({
      phone,
      template: 'order-cancelled-sms',
      data: { ...orderData } as Record<string, unknown>
    });
  }

  /**
   * Send payment confirmation SMS
   */
  async sendPaymentConfirmationSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    return this.sendSMS({
      phone,
      template: 'payment-confirmation-sms',
      data: { ...orderData } as Record<string, unknown>
    });
  }

  /**
   * Send delivery reminder SMS
   */
  async sendDeliveryReminderSMS(phone: string, orderData: OrderSMSData): Promise<boolean> {
    return this.sendSMS({
      phone,
      template: 'delivery-reminder-sms',
      data: { ...orderData } as Record<string, unknown>
    });
  }

  /**
   * Trigger subscriber event for order placement
   * This method directly triggers the subscriber system
   */
  async triggerOrderPlacedEvent(orderData: {
    id: string;
    customer: { phone: string; email: string; firstName: string; lastName: string };
    total: number;
    items: Array<{
      id: string;
      title: string;
      quantity: number;
      unit_price: number;
    }>;
    status: string;
  }): Promise<boolean> {
    try {
      // Directly send SMS without trying the /store/events/order.placed endpoint
      return this.sendOrderConfirmationSMS(
        orderData.customer.phone,
        {
          order_id: orderData.id,
          customer_name: `${orderData.customer.firstName} ${orderData.customer.lastName}`,
          total_amount: orderData.total,
          currency: 'INR'
        }
      );
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const smsService = SMSService.getInstance();

// Export individual functions for easier use
export const sendOrderConfirmationSMS = (phone: string, orderData: OrderSMSData) =>
  smsService.sendOrderConfirmationSMS(phone, orderData);

export const sendPaymentConfirmationSMS = (phone: string, orderData: OrderSMSData) =>
  smsService.sendPaymentConfirmationSMS(phone, orderData);

export const sendOrderShippedSMS = (phone: string, orderData: OrderSMSData) =>
  smsService.sendOrderShippedSMS(phone, orderData);

// Export the new subscriber trigger function
export const triggerOrderPlacedEvent = (orderData: {
  id: string;
  customer: { phone: string; email: string; firstName: string; lastName: string };
  total: number;
  items: Array<{
    id: string;
    title: string;
    quantity: number;
    unit_price: number;
  }>;
  status: string;
}) => smsService.triggerOrderPlacedEvent(orderData);

// Export test method for debugging
export const testSMSServiceHeaders = () => smsService.testHeaders();
