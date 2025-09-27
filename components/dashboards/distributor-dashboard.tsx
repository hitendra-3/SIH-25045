"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch, Shipment } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { StatusBadge } from "@/components/status-badge"
import { BiddingModal } from "@/components/bidding-modal"
import { Truck, Package, Thermometer, MapPin, Clock, Gavel } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function DistributorDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [batches, setBatches] = useState<ProduceBatch[]>([])
  const [shipments, setShipments] = useState<Shipment[]>([])
  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(null)
  const [updateData, setUpdateData] = useState({
    status: "",
    temperature: "",
    notes: "",
  })
  const [showBiddingModal, setShowBiddingModal] = useState(false)
  const [biddingBatch, setBiddingBatch] = useState<ProduceBatch | null>(null)
  const [availableForBidding, setAvailableForBidding] = useState<ProduceBatch[]>([])

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const storedBatches = localStorage.getItem("farm2trust_batches")
    const storedShipments = localStorage.getItem("farm2trust_shipments")

    if (storedBatches) {
      const allBatches = JSON.parse(storedBatches) as ProduceBatch[]
      const approvedBatches = allBatches.filter((b) => b.status === "approved" || b.status === "in-transit")
      setBatches(approvedBatches)

      const biddingBatches = allBatches.filter((b) => b.status === "approved")
      setAvailableForBidding(biddingBatches)
    }

    if (storedShipments) {
      setShipments(JSON.parse(storedShipments))
    }
  }

  const handleStatusUpdate = async (batchId: string) => {
    if (!user || !updateData.status) return

    const batchIndex = batches.findIndex((b) => b.id === batchId)
    if (batchIndex === -1) return

    const updatedBatch = { ...batches[batchIndex] }
    updatedBatch.status = updateData.status as any
    updatedBatch.updatedAt = new Date().toISOString()

    // Add blockchain transaction
    const txHash = blockchain.addTransaction(user.name, "UPDATE_TRANSPORT_STATUS", {
      batchId,
      status: updateData.status,
      temperature: updateData.temperature,
      notes: updateData.notes,
    })

    updatedBatch.transactions.push({
      txHash,
      actor: user.name,
      action: "UPDATE_TRANSPORT_STATUS",
      timestamp: new Date().toISOString(),
      data: {
        batchId,
        status: updateData.status,
        temperature: updateData.temperature,
        notes: updateData.notes,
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
    setUpdateData({ status: "", temperature: "", notes: "" })

    toast({
      title: "Status Updated",
      description: `Batch ${batchId} status updated to ${updateData.status}`,
    })
  }

  const handleOpenBidding = (batch: ProduceBatch) => {
    setBiddingBatch(batch)
    setShowBiddingModal(true)
  }

  const handleBidPlaced = () => {
    loadData() // Refresh data after bid is placed
  }

  const inTransitBatches = batches.filter((b) => b.status === "in-transit")
  const deliveredBatches = batches.filter((b) => b.status === "delivered")

  const stats = {
    totalShipments: batches.length,
    inTransit: inTransitBatches.length,
    delivered: deliveredBatches.length,
    avgDeliveryTime: "2.5 days",
  }

  return (
    <DashboardLayout title="Distributor Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Shipments</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalShipments}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Transit</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inTransit}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Delivered</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.delivered}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Delivery</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgDeliveryTime}</div>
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

        {/* Active Shipments */}
        <Card>
          <CardHeader>
            <CardTitle>Active Shipments</CardTitle>
            <CardDescription>Manage and track your current shipments</CardDescription>
          </CardHeader>
          <CardContent>
            {batches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Truck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active shipments.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {batches.map((batch) => (
                  <div key={batch.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{batch.cropName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Batch ID: {batch.id} • {batch.quantity} kg
                        </p>
                      </div>
                      <StatusBadge status={batch.status} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{batch.grade} Grade</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{batch.location.address.split(",")[0]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{new Date(batch.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Cold Chain</span>
                      </div>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button onClick={() => setSelectedBatch(batch)}>Update Status</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Update Shipment Status</DialogTitle>
                          <DialogDescription>Update the transport status for batch {batch.id}</DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="status">Transport Status</Label>
                            <Select
                              value={updateData.status}
                              onValueChange={(value) => setUpdateData({ ...updateData, status: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="in-transit">In Transit</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="at-retailer">At Retailer</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="temperature">Storage Temperature (°C)</Label>
                            <Input
                              id="temperature"
                              type="number"
                              value={updateData.temperature}
                              onChange={(e) => setUpdateData({ ...updateData, temperature: e.target.value })}
                              placeholder="4"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="notes">Transport Notes</Label>
                            <Textarea
                              id="notes"
                              value={updateData.notes}
                              onChange={(e) => setUpdateData({ ...updateData, notes: e.target.value })}
                              placeholder="Enter transport notes..."
                              rows={3}
                            />
                          </div>

                          <Button
                            onClick={() => handleStatusUpdate(batch.id)}
                            className="w-full"
                            disabled={!updateData.status}
                          >
                            Update Status
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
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
