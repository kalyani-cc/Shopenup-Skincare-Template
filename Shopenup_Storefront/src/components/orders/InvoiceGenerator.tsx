"use client";
import { useCallback, useState } from "react";
import { getAuthHeaders } from "@lib/shopenup/cookies";

export default function InvoiceGenerator({ order }: { order: any }) {
  const [isGenerating, setIsGenerating] = useState(false);

  // Check if order is delivered - only enable download for delivered orders
  const isOrderDelivered = order?.fulfillment_status?.toLowerCase() === 'delivered';

  const generateInvoice = useCallback(async () => {
    if (!order?.id || !isOrderDelivered) return;

    setIsGenerating(true);

    const downloadInvoice = async (resp: Response, orderId: string) => {
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${orderId}.pdf`; // Set filename
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    try {
      // Get backend URL and publishable key
      const backendUrl = process.env.NEXT_PUBLIC_SHOPENUP_BACKEND_URL;
      const publishableKey = process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || '';
      
      // Get customer authentication
      const authHeaders = await getAuthHeaders();
      
      // Build headers for backend API call
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'x-publishable-api-key': publishableKey,
      };
      
      // Add authorization if customer is authenticated
      if ('authorization' in authHeaders && authHeaders.authorization) {
        headers['authorization'] = authHeaders.authorization;
      }

      const invoiceUrl = `${backendUrl}/store/orders/${encodeURIComponent(order.id)}/invoices`;
      
      // Build headers for GET request
      const downloadHeaders: Record<string, string> = {
        'x-publishable-api-key': publishableKey,
      };
      
      // Add authorization if customer is authenticated
      if ('authorization' in authHeaders && authHeaders.authorization) {
        downloadHeaders['authorization'] = authHeaders.authorization;
      }
      
      // Step 1: Check if invoice already exists (GET request)
      // This checks if invoice was already generated from admin or store
      let downloadResp = await fetch(invoiceUrl, {
        method: 'GET',
        headers: downloadHeaders,
        credentials: 'include',
        cache: 'no-store',
      });
      
      // Step 2: If invoice doesn't exist (404), generate it first (POST request)
      if (!downloadResp.ok && downloadResp.status === 404) {
        
        try {
          const generateResp = await fetch(invoiceUrl, {
            method: 'POST',
            headers,
            credentials: 'include',
            cache: 'no-store',
          });

          if (!generateResp.ok) {
            const errorText = await generateResp.text().catch(() => "Unknown error");
            throw new Error(`Failed to generate invoice: ${errorText}`);
          }
          
          
          // After generation, fetch the invoice again
          downloadResp = await fetch(invoiceUrl, {
            method: 'GET',
            headers: downloadHeaders,
            credentials: 'include',
            cache: 'no-store',
          });
        } catch (generateError) {
          console.error('[InvoiceGenerator] Error generating invoice:', generateError);
          throw generateError;
        }
      }
      
      // Step 3: Download the invoice PDF (already fetched in Step 1 or Step 2)
      if (downloadResp.ok) {
        const contentType = downloadResp.headers.get("content-type") || "";
        const contentLength = downloadResp.headers.get("content-length");
        
        
        await downloadInvoice(downloadResp, order.id);
      } else {
        // Handle error responses
        const errorText = await downloadResp.text().catch(() => "Unknown error");
        console.error('[InvoiceGenerator] Error downloading invoice:', errorText);
        
        let errorMessage = `Failed to download invoice: ${downloadResp.statusText}`;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch {
          if (errorText && errorText !== "Unknown error") {
            errorMessage = errorText;
          }
        }
        
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Failed to download invoice:", error);
      alert("Failed to download invoice PDF. Please try again shortly.");
    } finally {
      setIsGenerating(false);
    }
  }, [order, isOrderDelivered]);

  // Disable button if order is not delivered or is generating
  const isDisabled = !isOrderDelivered || isGenerating;

  if (!isOrderDelivered) {
    return null; // Don't show button if order is not delivered
  }

  return (
    <button
      type="button"
      className="btn btn-sm w-100"
      onClick={generateInvoice}
      disabled={isDisabled}
    >
      {isGenerating ? "Generating..." : "Download Invoice"}
    </button>
  );
}
