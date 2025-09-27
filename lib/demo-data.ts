import type { User, ProduceBatch } from "./types"
import { BlockchainSimulator } from "./blockchain"

export const demoUsers: User[] = [
  {
    id: "1",
    email: "farmer.ram@demo.com",
    password: "Farmer@123",
    name: "Ram Kumar",
    role: "farmer",
    phone: "+91-9876543210",
    address: "Village Rampur, District Khurda, Odisha",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    email: "fpo.sunrise@demo.com",
    password: "FPO@123",
    name: "Sunrise Cooperative",
    role: "fpo",
    phone: "+91-9876543211",
    address: "Bhubaneswar, Odisha",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "3",
    email: "distributor.agro@demo.com",
    password: "Distributor@123",
    name: "Agro Logistics Ltd",
    role: "distributor",
    phone: "+91-9876543212",
    address: "Cuttack, Odisha",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "4",
    email: "retailer.freshmart@demo.com",
    password: "Retail@123",
    name: "FreshMart Store",
    role: "retailer",
    phone: "+91-9876543213",
    address: "Bhubaneswar Market, Odisha",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "5",
    email: "consumer.priya@demo.com",
    password: "Consumer@123",
    name: "Priya Sharma",
    role: "consumer",
    phone: "+91-9876543214",
    address: "Saheed Nagar, Bhubaneswar",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "6",
    email: "gov.admin@demo.com",
    password: "Gov@123",
    name: "Agriculture Department",
    role: "government",
    phone: "+91-9876543215",
    address: "Secretariat, Bhubaneswar",
    createdAt: "2024-01-01T00:00:00Z",
  },
]

export function initializeDemoData() {
  const blockchain = BlockchainSimulator.getInstance()

  // Create demo produce batches
  const demoBatches: ProduceBatch[] = [
    {
      id: "BATCH001",
      farmerId: "1",
      cropName: "Organic Rice",
      quantity: 100,
      grade: "A",
      price: 2500,
      harvestDate: "2024-01-15",
      images: ["/organic-rice-field.png"],
      location: {
        lat: 20.2961,
        lng: 85.8245,
        address: "Village Rampur, Khurda, Odisha",
      },
      status: "approved",
      transactions: [],
      createdAt: "2024-01-15T10:00:00Z",
      updatedAt: "2024-01-16T14:30:00Z",
    },
    {
      id: "BATCH002",
      farmerId: "1",
      cropName: "Turmeric",
      quantity: 50,
      grade: "Premium",
      price: 8000,
      harvestDate: "2024-01-20",
      images: ["/fresh-turmeric-harvest.jpg"],
      location: {
        lat: 20.2961,
        lng: 85.8245,
        address: "Village Rampur, Khurda, Odisha",
      },
      status: "in-transit",
      transactions: [],
      createdAt: "2024-01-20T08:00:00Z",
      updatedAt: "2024-01-22T16:45:00Z",
    },
  ]

  // Add blockchain transactions for demo batches
  demoBatches.forEach((batch) => {
    const registerTx = blockchain.addTransaction("Ram Kumar", "REGISTER_PRODUCE", {
      batchId: batch.id,
      cropName: batch.cropName,
      quantity: batch.quantity,
    })

    if (batch.status === "approved" || batch.status === "in-transit") {
      const approveTx = blockchain.addTransaction("Sunrise Cooperative", "APPROVE_QUALITY", {
        batchId: batch.id,
        grade: batch.grade,
      })
      batch.transactions.push({
        txHash: approveTx,
        actor: "Sunrise Cooperative",
        action: "APPROVE_QUALITY",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        data: { batchId: batch.id, grade: batch.grade },
      })
    }

    batch.transactions.unshift({
      txHash: registerTx,
      actor: "Ram Kumar",
      action: "REGISTER_PRODUCE",
      timestamp: batch.createdAt,
      data: { batchId: batch.id, cropName: batch.cropName, quantity: batch.quantity },
    })
  })

  // Store demo data
  if (typeof window !== "undefined") {
    localStorage.setItem("farm2trust_users", JSON.stringify(demoUsers))
    localStorage.setItem("farm2trust_batches", JSON.stringify(demoBatches))
  }

  return { users: demoUsers, batches: demoBatches }
}

export function loadDemoData() {
  if (typeof window === "undefined") return { users: [], batches: [] }

  const storedUsers = localStorage.getItem("farm2trust_users")
  const storedBatches = localStorage.getItem("farm2trust_batches")

  if (!storedUsers || !storedBatches) {
    return initializeDemoData()
  }

  return {
    users: JSON.parse(storedUsers) as User[],
    batches: JSON.parse(storedBatches) as ProduceBatch[],
  }
}
