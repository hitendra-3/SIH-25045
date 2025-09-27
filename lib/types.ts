export type UserRole = "farmer" | "fpo" | "distributor" | "retailer" | "consumer" | "government"

export interface User {
  id: string
  email: string
  password: string
  name: string
  role: UserRole
  phone?: string
  address?: string
  createdAt: string
}

export interface ProduceBatch {
  id: string
  farmerId: string
  cropName: string
  quantity: number
  grade: string
  price: number
  harvestDate: string
  images: string[]
  location: {
    lat: number
    lng: number
    address: string
  }
  status: "registered" | "approved" | "rejected" | "in-transit" | "at-retailer" | "sold"
  qrCode?: string
  transactions: BlockchainTransaction[]
  createdAt: string
  updatedAt: string
}

export interface BlockchainTransaction {
  txHash: string
  actor: string
  action: string
  timestamp: string
  previousHash?: string
  data: any
}

export interface QualityCheck {
  id: string
  batchId: string
  fpoId: string
  status: "approved" | "rejected"
  notes: string
  images: string[]
  txHash: string
  createdAt: string
}

export interface Shipment {
  id: string
  batchIds: string[]
  distributorId: string
  status: "picked-up" | "in-transit" | "delivered" | "stored"
  temperature?: number
  notes: string
  qrCode: string
  transactions: BlockchainTransaction[]
  createdAt: string
  updatedAt: string
}

export interface Purchase {
  id: string
  batchId: string
  consumerId: string
  retailerId: string
  quantity: number
  price: number
  paymentMethod: "card" | "cash"
  shippingAddress: string
  txHash: string
  createdAt: string
}

export type Language = "en" | "hi" | "or" | "kn"

export interface LanguageStrings {
  [key: string]: {
    en: string
    hi: string
    or: string
    kn: string
  }
}

export interface Bid {
  id: string
  batchId: string
  bidderId: string
  bidderName: string
  bidderRole: "distributor" | "retailer"
  amount: number
  quantity: number
  notes?: string
  status: "active" | "accepted" | "rejected" | "expired"
  expiresAt: string
  createdAt: string
}

export interface BiddingSession {
  id: string
  batchId: string
  farmerId: string
  startPrice: number
  currentHighestBid?: Bid
  bids: Bid[]
  status: "active" | "closed" | "cancelled"
  endsAt: string
  createdAt: string
}
