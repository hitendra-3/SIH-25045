"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { StatusBadge } from "@/components/status-badge"
import { BiddingModal } from "@/components/bidding-modal"
import { Store, Package, TrendingUp, ShoppingCart, Gavel } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function RetailerDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [batches, setBatches] = useState<ProduceBatch[]>([])
  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(null)
  const [retailPrice, setRetailPrice] = useState("")
  const [showBiddingModal, setShowBiddingModal] = useState(false)
  const [biddingBatch, setBiddingBatch] = useState<ProduceBatch | null>(null)
  const [availableForBidding, setAvailableForBidding] = useState<ProduceBatch[]>([])

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadBatches()
  }, [])

  const loadBatches = () => {
    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      const allBatches = JSON.parse(stored) as ProduceBatch[]
      const availableBatches = allBatches.filter(
        (b) => b.status === "delivered" || b.status === "at-retailer" || b.status === "sold",
      )
      setBatches(availableBatches)

      const biddingBatches = allBatches.filter((b) => b.status === "approved")
      setAvailableForBidding(biddingBatches)
    }
  }

  const handleMarkForSale = async (batchId: string) => {
    if (!user || !retailPrice) return

    const batchIndex = batches.findIndex((b) => b.id === batchId)
    if (batchIndex === -1) return

    const updatedBatch = { ...batches[batchIndex] }
    updatedBatch.status = "at-retailer"
    updatedBatch.updatedAt = new Date().toISOString()

    // Add blockchain transaction
    const txHash = blockchain.addTransaction(user.name, "MARK_FOR_SALE", {
      batchId,
      retailPrice: Number.parseFloat(retailPrice),
      retailer: user.name,
    })

    updatedBatch.transactions.push({
      txHash,
      actor: user.name,
      action: "MARK_FOR_SALE",
      timestamp: new Date().toISOString(),
      data: {
        batchId,
        retailPrice: Number.parseFloat(retailPrice),
        retailer: user.name,
      },
    })

    const updatedBatches = [...batches]
    updatedBatches[batchIndex] = updatedBatch
    setBatches(updatedBatches)

    // Update in localStorage
    const allBatches = JSON.parse(localStorage.getItem("farm2trust_batches") || "[]")
    const allBatchIndex = allBatches.findIndex((b: ProduceBatch) => b.id === batchId)
    if (allBatchIndex !== -1) {
      allBatches[allBatchIndex] = updatedBatch
      localStorage.setItem("farm2trust_batches", JSON.stringify(allBatches))
    }

    setSelectedBatch(null)
    setRetailPrice("")

    toast({
      title: "Product Listed for Sale",
      description: `Batch ${batchId} is now available for consumers`,
    })
  }

  const handleOpenBidding = (batch: ProduceBatch) => {
    setBiddingBatch(batch)
    setShowBiddingModal(true)
  }

  const handleBidPlaced = () => {
    loadBatches() // Refresh data after bid is placed
  }

  const availableForSale = batches.filter((b) => b.status === "at-retailer")
  const soldBatches = batches.filter((b) => b.status === "sold")
  const totalRevenue = soldBatches.reduce((sum, b) => sum + b.price * b.quantity, 0)

  const stats = {
    totalInventory: batches.length,
    availableForSale: availableForSale.length,
    sold: soldBatches.length,
    totalRevenue,
  }

  return (
    <DashboardLayout title="Retailer Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Inventory</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInventory}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">For Sale</CardTitle>
              <Store className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.availableForSale}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sold</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.sold}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gavel className="h-5 w-5" />
              Available for Bidding
            </CardTitle>
            <CardDescription>Place competitive bids on approved produce batches</CardDescription>
          </CardHeader>
          <CardContent>
            {availableForBidding.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Gavel className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No batches available for bidding.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableForBidding.map((batch) => (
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
                          <span className="text-sm text-muted-foreground">Starting Price:</span>
                          <span className="font-medium">₹{batch.price}/kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Quantity:</span>
                          <span className="font-medium">{batch.quantity} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Harvest:</span>
                          <span className="font-medium">{new Date(batch.harvestDate).toLocaleDateString()}</span>
                        </div>

                        <Button className="w-full" onClick={() => handleOpenBidding(batch)} variant="outline">
                          <Gavel className="h-4 w-4 mr-2" />
                          Place Bid
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inventory Management */}
        <Card>
          <CardHeader>
            <CardTitle>Inventory Management</CardTitle>
            <CardDescription>Manage your produce inventory and set retail prices</CardDescription>
          </CardHeader>
          <CardContent>
            {batches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Store className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No inventory available.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {batches.map((batch) => (
                  <div key={batch.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{batch.cropName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Batch ID: {batch.id} • {batch.quantity} kg • Grade {batch.grade}
                        </p>
                      </div>
                      <StatusBadge status={batch.status} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-muted-foreground">Farm Price</span>
                        <p className="font-medium">₹{batch.price}/kg</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Quantity</span>
                        <p className="font-medium">{batch.quantity} kg</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Harvest Date</span>
                        <p className="font-medium">{new Date(batch.harvestDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Total Value</span>
                        <p className="font-medium">₹{(batch.price * batch.quantity).toLocaleString()}</p>
                      </div>
                    </div>

                    {batch.status === "delivered" && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button onClick={() => setSelectedBatch(batch)}>Mark for Sale</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Set Retail Price</DialogTitle>
                            <DialogDescription>Set the retail price for batch {batch.id}</DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Crop Name</Label>
                                <p className="font-medium">{batch.cropName}</p>
                              </div>
                              <div>
                                <Label>Farm Price</Label>
                                <p className="font-medium">₹{batch.price}/kg</p>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="retailPrice">Retail Price (₹/kg)</Label>
                              <Input
                                id="retailPrice"
                                type="number"
                                step="0.01"
                                value={retailPrice}
                                onChange={(e) => setRetailPrice(e.target.value)}
                                placeholder="Enter retail price"
                              />
                              <p className="text-sm text-muted-foreground">
                                Suggested: ₹{(batch.price * 1.3).toFixed(2)}/kg (30% markup)
                              </p>
                            </div>

                            <Button
                              onClick={() => handleMarkForSale(batch.id)}
                              className="w-full"
                              disabled={!retailPrice}
                            >
                              Mark for Sale
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}

                    {batch.status === "at-retailer" && (
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">Available for sale</span>
                      </div>
                    )}

                    {batch.status === "sold" && (
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-blue-600">Sold</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {biddingBatch && (
          <BiddingModal
            isOpen={showBiddingModal}
            onClose={() => {
              setShowBiddingModal(false)
              setBiddingBatch(null)
            }}
            batch={biddingBatch}
            onBidPlaced={handleBidPlaced}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
