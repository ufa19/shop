// Cart related types

export interface Cart {
  id: string;
  user_id?: string;
  session_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  created_at: Date;
  updated_at: Date;
}

export interface CartItemWithProduct extends CartItem {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock_quantity: number;
    images: Array<{
      url: string;
      alt_text?: string;
      is_primary: boolean;
    }>;
  };
}

export interface CartWithItems extends Cart {
  items: CartItemWithProduct[];
  total: number;
}

// API request/response types
export interface AddToCartRequest {
  product_id: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CartResponse {
  cart: CartWithItems;
}
