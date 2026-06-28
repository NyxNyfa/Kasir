// Product & Category
export interface Category {
  id: string
  name: string
  slug: string
  sort_order: number
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  category_id: string
  image_url: string | null
  is_available: boolean
  is_featured: boolean
  created_at: string
}

// Order
export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled'
export type OrderType = 'self_order' | 'cashier'
export type PaymentMethod = 'cash' | 'qris' | 'debit'

export interface Order {
  id: string
  customer_name: string
  customer_phone: string | null
  customer_email: string | null
  order_type: OrderType
  status: OrderStatus
  total_amount: number
  payment_method: PaymentMethod | null
  payment_status: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: number
  subtotal: number
}

// Staff
export type StaffRole = 'cashier' | 'owner'

export interface Staff {
  id: string
  auth_user_id: string
  full_name: string
  role: StaffRole
  pin_code: string | null
}
