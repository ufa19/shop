// Product related types

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: string;
  is_deleted: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProductWithDetails extends Product {
  category: {
    id: string;
    name: string;
    description?: string;
  };
  images: ProductImage[];
  specifications: ProductSpecification[];
  averageRating?: number;
  reviewCount?: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text?: string;
  is_primary: boolean;
  created_at: Date;
}

export interface ProductSpecification {
  id: string;
  product_id: string;
  key: string;
  value: string;
  created_at: Date;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

// API request/response types
export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  category_id: string;
  images?: Array<{
    url: string;
    alt_text?: string;
    is_primary: boolean;
  }>;
  specifications?: Array<{
    key: string;
    value: string;
  }>;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
  stock_quantity?: number;
  category_id?: string;
}

export interface GetProductsQuery {
  page?: number;
  limit?: number;
  category_id?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  sort_by?: 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'created_at_desc';
}

export interface ProductListResponse {
  products: ProductWithDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
