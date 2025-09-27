"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { useTranslation } from "@/lib/i18n"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { generateQRCode, downloadQRCode } from "@/lib/qr-generator"
import { StatusBadge } from "@/components/status-badge"
import { BlockchainTimeline } from "@/components/blockchain-timeline"
import { Plus, Download, MapPin, Calendar, Package, TrendingUp } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function FarmerDashboard() {
  const { user, language } = useAuth()
  const { t } = useTranslation(language)
  const { toast } = useToast()
  const [batches, setBatches] = useState<ProduceBatch[]>([])
  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    cropName: "",
    quantity: "",
    grade: "A",
    price: "",
    harvestDate: "",
    location: "Village Rampur, Khurda, Odisha",
  })

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadBatches()
  }, [])

  const loadBatches = () => {
    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      const allBatches = JSON.parse(stored) as ProduceBatch[]
      const userBatches = allBatches.filter((batch) => batch.farmerId === user?.id)
      setBatches(userBatches)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return

    const batchId = `BATCH${Date.now().toString().slice(-6)}`
    const newBatch: ProduceBatch = {
      id: batchId,
      farmerId: user.id,
      cropName: formData.cropName,
      quantity: Number.parseInt(formData.quantity),
      grade: formData.grade,
      price: Number.parseFloat(formData.price),
      harvestDate: formData.harvestDate,
      images: [
        formData.cropName.toLowerCase().includes("rice") ? "/organic-rice-field.png" : "/fresh-turmeric-harvest.jpg",
      ],
      location: {
        lat: 20.2961,
        lng: 85.8245,
        address: formData.location,
      },
      status: "registered",
      transactions: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Add blockchain transaction
    const txHash = blockchain.addTransaction(user.name, "REGISTER_PRODUCE", {
      batchId,
      cropName: formData.cropName,
      quantity: Number.parseInt(formData.quantity),
    })

    newBatch.transactions.push({
      txHash,
      actor: user.name,
      action: "REGISTER_PRODUCE",
      timestamp: new Date().toISOString(),
      data: { batchId, cropName: formData.cropName, quantity: Number.parseInt(formData.quantity) },
    })

    // Generate QR code
    const qrData = JSON.stringify({ batchId, txHash })
    newBatch.qrCode = generateQRCode(qrData)

    // Save to localStorage
    const stored = localStorage.getItem("farm2trust_batches")
    const allBatches = stored ? JSON.parse(stored) : []
    allBatches.push(newBatch)
    localStorage.setItem("farm2trust_batches", JSON.stringify(allBatches))

    setBatches((prev) => [...prev, newBatch])
    setShowAddForm(false)
    setFormData({
      cropName: "",
      quantity: "",
      grade: "A",
      price: "",
      harvestDate: "",
      location: "Village Rampur, Khurda, Odisha",
    })

    toast({
      title: "Produce Registered Successfully",
      description: `Batch ${batchId} has been registered on the blockchain`,
    })
  }

  const handleDownloadQR = (batch: ProduceBatch) => {
    if (batch.qrCode) {
      downloadQRCode(batch.qrCode, `qr-${batch.id}.png`)
      toast({
        title: "QR Code Downloaded",
        description: `QR code for batch ${batch.id} has been downloaded`,
      })
    }
  }

  const stats = {
    totalBatches: batches.length,
    approvedBatches: batches.filter((b) => b.status === "approved").length,
    totalValue: batches.reduce((sum, b) => sum + b.price * b.quantity, 0),
    avgPrice: batches.length > 0 ? batches.reduce((sum, b) => sum + b.price, 0) / batches.length : 0,
  }

  return (
    <DashboardLayout title="Farmer Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBatches}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approvedBatches}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalValue.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Price/kg</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.avgPrice.toFixed(0)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Add New Produce */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Register New Produce</CardTitle>
                <CardDescription>Add a new batch of produce to the blockchain</CardDescription>
              </div>
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Produce
              </Button>
            </div>
          </CardHeader>

          {showAddForm && (
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cropName">Crop Name</Label>
                    <Input
                      id="cropName"
                      value={formData.cropName}
                      onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                      placeholder="e.g., Organic Rice, Turmeric"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity (kg)</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      placeholder="100"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade</Label>
                    <Select
                      value={formData.grade}
                      onValueChange={(value) => setFormData({ ...formData, grade: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Premium">Premium</SelectItem>
                        <SelectItem value="A">Grade A</SelectItem>
                        <SelectItem value="B">Grade B</SelectItem>
                        <SelectItem value="C">Grade C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price per kg (₹)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="25.00"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="harvestDate">Harvest Date</Label>
                    <Input
                      id="harvestDate"
                      type="date"
                      value={formData.harvestDate}
                      onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Farm Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Village, District, State"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit">Register Produce</Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          )}
        </Card>

        {/* Produce Batches */}
        <Card>
          <CardHeader>
            <CardTitle>My Produce Batches</CardTitle>
            <CardDescription>Track your registered produce through the supply chain</CardDescription>
          </CardHeader>
          <CardContent>
            {batches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No produce batches registered yet.</p>
                <p className="text-sm">Click "Add Produce" to register your first batch.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {batches.map((batch) => (
                  <div key={batch.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{batch.cropName}</h3>
                        <p className="text-sm text-muted-foreground">Batch ID: {batch.id}</p>
                      </div>
                      <StatusBadge status={batch.status} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{batch.quantity} kg</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">₹{batch.price}/kg</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{new Date(batch.harvestDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{batch.location.address.split(",")[0]}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadQR(batch)}
                        disabled={!batch.qrCode}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download QR
                      </Button>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedBatch(batch)}>
                            View Timeline
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Blockchain Timeline - {batch.cropName}</DialogTitle>
                            <DialogDescription>Complete transaction history for batch {batch.id}</DialogDescription>
                          </DialogHeader>
                          {selectedBatch && <BlockchainTimeline transactions={selectedBatch.transactions} />}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
