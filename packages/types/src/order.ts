// Order related types

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface Order {
  id: string;
  user_id?: string;
  status: OrderStatus;
  total_amount: number;
  delivery_address: string;
  created_at: Date;
  updated_at: Date;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price_at_order: number;
  created_at: Date;
}

export interface OrderItemWithProduct extends OrderItem {
  product: {
    id: string;
    name: string;
    description: string;
    images: Array<{
      url: string;
      alt_text?: string;
    }>;
  };
}

export interface OrderWithItems extends Order {
  items: OrderItemWithProduct[];
}

// API request/response types
export interface CreateOrderRequest {
  delivery_address: string;
  // Items will be taken from user's cart
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export interface OrderListResponse {
  orders: OrderWithItems[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetOrdersQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  user_id?: string;
}
