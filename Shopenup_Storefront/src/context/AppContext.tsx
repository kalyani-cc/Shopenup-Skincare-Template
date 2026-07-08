import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getAuthHeaders } from '@/lib/shopenup/cookies';
import { getCustomer } from '@/lib/shopenup/customer';
import { useQueryClient } from '@tanstack/react-query';

interface AppContextType {
  cartItemCount: number;
  favouriteCount: number;
  isLoggedIn: boolean;
  isLoading: boolean;
  wishlistVersion: number; // Increments when wishlist changes to trigger refetch
  pincode: string | null;
  updateCartCount: (count: number) => void;
  updateFavouriteCount: (count: number) => void;
  triggerWishlistRefetch: () => void; // Call this when wishlist items are added/removed
  setLoggedIn: (loggedIn: boolean) => void;
  setPincode: (pincode: string | null) => void;
  resetAppState: () => void;
  checkAuthStatus: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [cartItemCount, setCartItemCount] = useState(0);
  const [favouriteCount, setFavouriteCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlistVersion, setWishlistVersion] = useState(0);
  const [pincode, setPincodeState] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Load pincode from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPincode = localStorage.getItem('user_pincode');
      if (savedPincode && savedPincode.length === 6) {
        setPincodeState(savedPincode);
      }
    }
  }, []);

  // Save pincode to localStorage whenever it changes
  const setPincode = (newPincode: string | null) => {
    setPincodeState(newPincode);
    if (typeof window !== 'undefined') {
      if (newPincode && newPincode.length === 6) {
        localStorage.setItem('user_pincode', newPincode);
      } else {
        localStorage.removeItem('user_pincode');
      }
    }
  };

  // Check authentication status on mount and when needed
  const checkAuthStatus = async () => {
    try {
      const headers = await getAuthHeaders();
      if ('authorization' in headers && headers.authorization) {
        // Check if the token is valid by trying to get customer data
        const customer = await getCustomer();

        if (customer) {
          setIsLoggedIn(true);
          
          // Sync cart when user is authenticated
          try {
            const { syncCartOnLogin } = await import('@/lib/shopenup/cart-sync');
            const cartSyncResult = await syncCartOnLogin();
            if (cartSyncResult.success) {
              // Invalidate cart queries to trigger refetch and update cart count
              await queryClient.invalidateQueries({ queryKey: ["cart"] });
            }
          } catch (error) {
            console.warn('⚠️ Cart sync failed on auth check:', error);
          }
        } else {
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Check auth status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const updateCartCount = (count: number) => {
    setCartItemCount(count);
  };

  const updateFavouriteCount = (count: number) => {
    setFavouriteCount(count);
  };

  const triggerWishlistRefetch = () => {
    // Increment version to trigger wishlist refetch in components
    setWishlistVersion(prev => prev + 1);
  };

  const setLoggedIn = (loggedIn: boolean) => {
    setIsLoggedIn(loggedIn);
  };

  const resetAppState = async () => {
    setCartItemCount(0);
    setFavouriteCount(0);
    setIsLoggedIn(false);
    
    // Clear cart data on logout
    try {
      const { clearCartOnLogout } = await import('@/lib/shopenup/cart-sync');
      await clearCartOnLogout();
    } catch (error) {
      console.warn('⚠️ Failed to clear cart on logout:', error);
    }
    
  };

  const value = {
    cartItemCount,
    favouriteCount,
    isLoggedIn,
    isLoading,
    wishlistVersion,
    pincode,
    updateCartCount,
    updateFavouriteCount,
    triggerWishlistRefetch,
    setLoggedIn,
    setPincode,
    resetAppState,
    checkAuthStatus,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
