export type UserRole = "customer" | "braider" | "seller" | "admin" | "supplier";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  bio?: string;
  location?: string;
  createdAt: string;
}

export interface BraiderProfile extends UserProfile {
  services: Service[];
  gallery: string[];
  rating: number;
  reviewCount: number;
  availability: Availability;
  stripeAccountId?: string;
  feeTier?: number; // e.g., 0.10, 0.15, 0.20
}

export interface SellerProfile extends UserProfile {
  businessName: string;
  sellerType: "brand" | "boutique" | "local_vendor" | "hair_supplier";
  logo: string;
  website?: string;
  isVerified: boolean;
  markets: string[]; // cities/regions served
  rating: number;
  reviewCount: number;
  stripeAccountId?: string;
  shopifyStoreUrl?: string;
  isConnectedToShopify?: boolean;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
  category: string;
  image?: string;
}

export interface Availability {
  [day: string]: {
    start: string;
    end: string;
    slots: string[];
  };
}

export interface Booking {
  id: string;
  customerId: string;
  braiderId: string;
  serviceId: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  totalPrice: number;
  depositPaid: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  bookingId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface Tutorial {
  id: string;
  braiderId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  price: number; // 0 for free
  category: "tax" | "technique" | "marketing" | "business";
  isPublished: boolean;
  createdAt: string;
  enrolledCount: number;
}

export interface TaxLog {
  id: string;
  braiderId: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  description: string;
  date: string;
  receiptUrl?: string;
}

export interface BusinessChecklist {
  id: string;
  braiderId: string;
  items: {
    id: string;
    task: string;
    completed: boolean;
    category: "legal" | "finance" | "marketing";
  }[];
}

export interface ClientNote {
  id: string;
  braiderId: string;
  customerId: string;
  note: string;
  lastServiceDate: string;
  preferences: string[];
}

export type ProductCategory = 
  | "braiding hair" 
  | "edge control" 
  | "gels" 
  | "beads" 
  | "clips" 
  | "combs" 
  | "bonnets" 
  | "hair care" 
  | "salon tools" 
  | "accessories" 
  | "wholesale bundles"
  | "streetwear"
  | "boutique"
  | "jewelry"
  | "shoes"
  | "game-day"
  | "hair products"
  | "beauty bundles";

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number; // retail price
  wholesalePrice?: number;
  minOrderQuantity?: number;
  inventoryCount?: number;
  image: string;
  gallery?: string[];
  description: string;
  rating: number;
  reviewCount: number;
  usageStyles?: string[]; // styles this product is good for
  markets: string[]; // cities served
  isPromoted: boolean;
  isVerified: boolean;
  createdAt: string;
  shopifyId?: string;
}

export interface ProductSKU {
  id: string;
  productId: string;
  sku: string;
  name: string; // e.g. "Jet Black #1"
  inventory: number;
  price?: number; // override if needed
}

export interface SellerOrder {
  id: string;
  braiderId: string;
  sellerId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  shippingAddress: string;
  paymentStatus: "unpaid" | "paid";
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  skuId?: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Promotion {
  id: string;
  sellerId: string;
  productId?: string; // if promoting a specific product
  title: string;
  description: string;
  image: string;
  startDate: string;
  endDate: string;
  type: "banner" | "featured_product" | "brand_highlight";
  status: "active" | "inactive";
}

export interface CartItem {
  productId: string;
  skuId?: string;
  quantity: number;
  product?: Product;
}

export interface Cart {
  uid: string;
  items: CartItem[];
  updatedAt: string;
}

export interface ServiceProduct {
  serviceId: string;
  productId: string;
  quantity: number;
  isRecommended: boolean;
}

export interface PaperclipAgent {
  id: string;
  name: string;
  role: "CEO" | "Support" | "Marketing" | "Payouts";
  status: "active" | "idle" | "error";
  budget: number;
  spent: number;
  lastHeartbeat: string;
  goals: string[];
  tasksCompleted: number;
}

export interface PaperclipHeartbeat {
  timestamp: string;
  agentId: string;
  action: string;
  result: string;
}
