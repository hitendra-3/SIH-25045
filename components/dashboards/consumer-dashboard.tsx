"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch, Purchase } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { parseQRCode } from "@/lib/qr-generator"
import { StatusBadge } from "@/components/status-badge"
import { BlockchainTimeline } from "@/components/blockchain-timeline"
import { PaymentSuccessModal } from "@/components/payment-success-modal"
import { QrCode, ShoppingCart, MapPin, User, CreditCard } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function ConsumerDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [availableBatches, setAvailableBatches] = useState<ProduceBatch[]>([])
  const [scannedBatch, setScannedBatch] = useState<ProduceBatch | null>(null)
  const [qrInput, setQrInput] = useState("")
  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(null)
  const [purchaseData, setPurchaseData] = useState({
    quantity: "",
    address: "",
    cardNumber: "4111 1111 1111 1111",
    expiry: "12/34",
    cvv: "123",
  })
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false)
  const [paymentDetails, setPaymentDetails] = useState<any>(null)

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadAvailableBatches()
  }, [])

  const loadAvailableBatches = () => {
    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      const allBatches = JSON.parse(stored) as ProduceBatch[]
      const available = allBatches.filter((b) => b.status === "at-retailer")
      setAvailableBatches(available)
    }
  }

  const handleQRScan = () => {
    if (!qrInput.trim()) {
      toast({
        title: "Error",
        description: "Please enter a QR code or batch ID",
        variant: "destructive",
      })
      return
    }

    // Try to parse as QR code first, then as batch ID
    const parsed = parseQRCode(qrInput)
    const batchId = parsed?.batchId || qrInput

    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      const allBatches = JSON.parse(stored) as ProduceBatch[]
      const batch = allBatches.find((b) => b.id === batchId)

      if (batch) {
        setScannedBatch(batch)
        toast({
          title: "QR Code Scanned Successfully",
          description: `Found batch: ${batch.cropName}`,
        })
      } else {
        toast({
          title: "Batch Not Found",
          description: "No batch found with this ID",
          variant: "destructive",
        })
      }
    }
  }

  const handlePurchase = async (batchId: string) => {
    if (!user || !purchaseData.quantity || !purchaseData.address) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const batch = availableBatches.find((b) => b.id === batchId)
    if (!batch) return

    toast({
      title: "Processing Payment...",
      description: "Please wait while we process your payment",
    })

    // Simulate payment processing with longer delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Create purchase record
    const purchase: Purchase = {
      id: `PUR${Date.now()}`,
      batchId,
      consumerId: user.id,
      retailerId: "retailer-1",
      quantity: Number.parseInt(purchaseData.quantity),
      price: batch.price,
      paymentMethod: "card",
      shippingAddress: purchaseData.address,
      txHash: "",
      createdAt: new Date().toISOString(),
    }

    // Add blockchain transaction
    const txHash = blockchain.addTransaction(user.name, "PURCHASE_PRODUCT", {
      batchId,
      quantity: Number.parseInt(purchaseData.quantity),
      totalAmount: batch.price * Number.parseInt(purchaseData.quantity),
      consumer: user.name,
    })

    purchase.txHash = txHash

    // Update batch status
    const batchIndex = availableBatches.findIndex((b) => b.id === batchId)
    if (batchIndex !== -1) {
      const updatedBatch = { ...availableBatches[batchIndex] }
      updatedBatch.status = "sold"
      updatedBatch.updatedAt = new Date().toISOString()

      updatedBatch.transactions.push({
        txHash,
        actor: user.name,
        action: "PURCHASE_PRODUCT",
        timestamp: new Date().toISOString(),
        data: {
          batchId,
          quantity: Number.parseInt(purchaseData.quantity),
          totalAmount: batch.price * Number.parseInt(purchaseData.quantity),
          consumer: user.name,
        },
      })

      // Update localStorage
      const allBatches = JSON.parse(localStorage.getItem("farm2trust_batches") || "[]")
      const allBatchIndex = allBatches.findIndex((b: ProduceBatch) => b.id === batchId)
      if (allBatchIndex !== -1) {
        allBatches[allBatchIndex] = updatedBatch
        localStorage.setItem("farm2trust_batches", JSON.stringify(allBatches))
      }

      // Update local state
      const updatedBatches = [...availableBatches]
      updatedBatches[batchIndex] = updatedBatch
      setAvailableBatches(updatedBatches)
    }

    // Save purchase
    const purchases = JSON.parse(localStorage.getItem("farm2trust_purchases") || "[]")
    purchases.push(purchase)
    localStorage.setItem("farm2trust_purchases", JSON.stringify(purchases))

    setPaymentDetails({
      productName: batch.cropName,
      quantity: Number.parseInt(purchaseData.quantity),
      totalAmount: batch.price * Number.parseInt(purchaseData.quantity),
      batchId: batch.id,
      txHash: txHash,
    })

    setSelectedBatch(null)
    setPurchaseData({
      quantity: "",
      address: "",
      cardNumber: "4111 1111 1111 1111",
      expiry: "12/34",
      cvv: "123",
    })

    // Show success modal
    setShowPaymentSuccess(true)
  }

  return (
    <DashboardLayout title="Consumer Dashboard">
      <div className="space-y-6">
        {/* QR Scanner */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Scan QR Code
            </CardTitle>
            <CardDescription>Scan a QR code or enter batch ID to trace produce from farm to fork</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter QR code data or batch ID (e.g., BATCH001)"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleQRScan}>
                  <QrCode className="h-4 w-4 mr-2" />
                  Scan
                </Button>
              </div>

              <div className="text-sm text-muted-foreground">
                <p>Try these sample batch IDs: BATCH001, BATCH002</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scanned Product Details */}
        {scannedBatch && (
          <Card>
            <CardHeader>
              <CardTitle>Product Traceability</CardTitle>
              <CardDescription>Complete farm-to-fork journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Product Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{scannedBatch.cropName}</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Batch ID:</span>
                        <code className="text-sm bg-muted px-2 py-1 rounded">{scannedBatch.id}</code>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Grade:</span>
                        <span className="text-sm font-medium">{scannedBatch.grade}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Quantity:</span>
                        <span className="text-sm font-medium">{scannedBatch.quantity} kg</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Status:</span>
                        <StatusBadge status={scannedBatch.status} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Farm Information</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Farmer: Ram Kumar</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{scannedBatch.location.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Harvest Date:</span>
                        <span className="text-sm">{new Date(scannedBatch.harvestDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Blockchain Timeline */}
                <BlockchainTimeline transactions={scannedBatch.transactions} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Available Products */}
        <Card>
          <CardHeader>
            <CardTitle>Available Products</CardTitle>
            <CardDescription>Fresh produce available for purchase</CardDescription>
          </CardHeader>
          <CardContent>
            {availableBatches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No products available for purchase.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableBatches.map((batch) => (
                  <Card key={batch.id} className="border-border/50">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{batch.cropName}</CardTitle>
                          <CardDescription>Grade {batch.grade}</CardDescription>
                        </div>
                        <StatusBadge status={batch.status} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Price:</span>
                          <span className="font-medium">₹{batch.price}/kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Available:</span>
                          <span className="font-medium">{batch.quantity} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Harvest:</span>
                          <span className="font-medium">{new Date(batch.harvestDate).toLocaleDateString()}</span>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button className="w-full" onClick={() => setSelectedBatch(batch)}>
                              <ShoppingCart className="h-4 w-4 mr-2" />
                              Buy Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Purchase {batch.cropName}</DialogTitle>
                              <DialogDescription>Complete your purchase with demo payment</DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Product</Label>
                                  <p className="font-medium">{batch.cropName}</p>
                                </div>
                                <div>
                                  <Label>Price</Label>
                                  <p className="font-medium">₹{batch.price}/kg</p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="quantity">Quantity (kg)</Label>
                                <Input
                                  id="quantity"
                                  type="number"
                                  max={batch.quantity}
                                  value={purchaseData.quantity}
                                  onChange={(e) => setPurchaseData({ ...purchaseData, quantity: e.target.value })}
                                  placeholder="Enter quantity"
                                />
                              </div>

                              <div className="space-y-2">
                                <Label htmlFor="address">Shipping Address</Label>
                                <Textarea
                                  id="address"
                                  value={purchaseData.address}
                                  onChange={(e) => setPurchaseData({ ...purchaseData, address: e.target.value })}
                                  placeholder="Enter your shipping address"
                                  rows={2}
                                />
                              </div>

                              <div className="space-y-2">
                                <Label>Demo Payment Details</Label>
                                <div className="grid grid-cols-3 gap-2">
                                  <Input
                                    value={purchaseData.cardNumber}
                                    onChange={(e) => setPurchaseData({ ...purchaseData, cardNumber: e.target.value })}
                                    placeholder="Card Number"
                                  />
                                  <Input
                                    value={purchaseData.expiry}
                                    onChange={(e) => setPurchaseData({ ...purchaseData, expiry: e.target.value })}
                                    placeholder="MM/YY"
                                  />
                                  <Input
                                    value={purchaseData.cvv}
                                    onChange={(e) => setPurchaseData({ ...purchaseData, cvv: e.target.value })}
                                    placeholder="CVV"
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Demo card: 4111 1111 1111 1111, 12/34, 123
                                </p>
                              </div>

                              {purchaseData.quantity && (
                                <div className="p-3 bg-muted rounded-lg">
                                  <div className="flex justify-between">
                                    <span>Total Amount:</span>
                                    <span className="font-bold">
                                      ₹{(batch.price * Number.parseInt(purchaseData.quantity || "0")).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )}

                              <Button
                                onClick={() => handlePurchase(batch.id)}
                                className="w-full"
                                disabled={!purchaseData.quantity || !purchaseData.address}
                              >
                                <CreditCard className="h-4 w-4 mr-2" />
                                Complete Purchase
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {paymentDetails && (
          <PaymentSuccessModal
            isOpen={showPaymentSuccess}
            onClose={() => {
              setShowPaymentSuccess(false)
              setPaymentDetails(null)
            }}
            purchaseDetails={paymentDetails}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
