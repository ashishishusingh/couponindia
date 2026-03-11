export interface Coupon {
  id: string;
  title: string;
  description: string;
  brand: string;
  category: string;
  discount: string;
  expiryDate: string;
  price: number;
  sellerId: string;
  buyerId?: string;
  status: 'active' | 'sold' | 'expired' | 'pending' | 'rejected';
  imageUrl?: string;
  location?: string;
  isVerified: boolean;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: 'user' | 'admin';
  balance: number;
  couponsSold: number;
  couponsBought: number;
  isBlocked?: boolean;
  preferredCategories?: string[];
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  createdAt: any;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'alert' | 'success';
  isRead: boolean;
  createdAt: any;
}

export interface Transaction {
  id: string;
  userId: string;
  couponId?: string;
  amount: number;
  type: 'buy' | 'sell' | 'withdraw';
  status: 'success' | 'pending' | 'failed';
  timestamp: any;
}

export interface CouponCode {
  id: string; // Same as couponId
  code: string;
  sellerId: string;
  buyerId?: string;
}
