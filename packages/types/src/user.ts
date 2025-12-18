// User related types

export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface Wishlist {
  id: string;
  user_id: string;
  product_id: string;
  created_at: Date;
}

export interface WishlistWithProduct extends Wishlist {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    images: Array<{
      url: string;
      alt_text?: string;
      is_primary: boolean;
    }>;
  };
}

export interface CompareList {
  id: string;
  user_id: string;
  product_id: string;
  created_at: Date;
}

export interface CompareListWithProduct extends CompareList {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    images: Array<{
      url: string;
      alt_text?: string;
      is_primary: boolean;
    }>;
    specifications: Array<{
      key: string;
      value: string;
    }>;
  };
}

// API request/response types
export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface AddToWishlistRequest {
  product_id: string;
}

export interface AddToCompareRequest {
  product_id: string;
}
