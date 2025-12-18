// Review related types

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number; // 1-5
  comment?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ReviewWithUser extends Review {
  user: {
    id: string;
    name: string;
  };
}

// API request/response types
export interface CreateReviewRequest {
  product_id: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  comment?: string;
}

export interface ReviewListResponse {
  reviews: ReviewWithUser[];
  total: number;
  averageRating: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}
