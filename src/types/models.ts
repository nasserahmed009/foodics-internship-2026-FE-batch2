// Types mirrored 1:1 from the Foolix Mock API documentation.

export type Role = 'cashier' | 'admin'

export type OrderType = 'dine_in' | 'takeaway' | 'delivery'

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface Category {
  id: number
  name: string
  nameAr: string
  sortOrder: number
}

export interface Modifier {
  id: number
  name: string
  price: number
}

export interface Product {
  id: number
  name: string
  nameAr: string
  description: string
  price: number
  categoryId: number
  imageUrl: string
  available: boolean
  modifiers: Modifier[]
}

export interface OrderItemModifier {
  name: string
  price: number
}

export interface OrderItem {
  productId: number
  name: string
  qty: number
  unitPrice: number
  modifiers: OrderItemModifier[]
  lineTotal: number
}

export interface Customer {
  name: string
  phone: string
  address?: string
}

export interface Order {
  id: number
  number: number
  status: OrderStatus
  type: OrderType
  table: number | null
  customer: Customer | null
  items: OrderItem[]
  subtotal: number
  tax: number
  total: number
  notes: string
  createdAt: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface ApiErrorBody {
  message?: string
}

// ---------------------------------------------------------------
// UI-only types (not part of the API contract) for the cashier POS
// ---------------------------------------------------------------

/** A modifier the cashier has selected for a cart line, with its price snapshot. */
export interface SelectedModifier {
  modifierId: number
  name: string
  price: number
}

/** One line in the in-progress cart. Not sent to the API until checkout. */
export interface CartLine {
  /** Local-only id, stable across re-renders so v-for keys don't thrash. */
  lineId: string
  productId: number
  name: string
  imageUrl: string
  unitPrice: number
  modifiers: SelectedModifier[]
  qty: number
  /** Special instructions for this line. Not part of the documented API —
   *  folded into the order-level `notes` string on checkout. */
  note: string
}

