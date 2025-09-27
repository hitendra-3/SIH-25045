"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { StatusBadge } from "@/components/status-badge"
import { CheckCircle, XCircle, Package, Clock } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

export default function FPODashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [batches, setBatches] = useState<ProduceBatch[]>([])
  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(null)
  const [qualityNotes, setQualityNotes] = useState("")

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadBatches()
  }, [])

  const loadBatches = () => {
    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      const allBatches = JSON.parse(stored) as ProduceBatch[]
      setBatches(allBatches)
    }
  }

  const handleQualityCheck = async (batchId: string, status: "approved" | "rejected") => {
    if (!user) return

    const batchIndex = batches.findIndex((b) => b.id === batchId)
    if (batchIndex === -1) return

    const updatedBatch = { ...batches[batchIndex] }
    updatedBatch.status = status
    updatedBatch.updatedAt = new Date().toISOString()

    // Add blockchain transaction
    const txHash = blockchain.addTransaction(user.name, status === "approved" ? "APPROVE_QUALITY" : "REJECT_QUALITY", {
      batchId,
      notes: qualityNotes,
      grade: updatedBatch.grade,
    })

    updatedBatch.transactions.push({
      txHash,
      actor: user.name,
      action: status === "approved" ? "APPROVE_QUALITY" : "REJECT_QUALITY",
      timestamp: new Date().toISOString(),
      data: { batchId, notes: qualityNotes, grade: updatedBatch.grade },
    })

    const updatedBatches = [...batches]
    updatedBatches[batchIndex] = updatedBatch
    setBatches(updatedBatches)

    // Save to localStorage
    localStorage.setItem("farm2trust_batches", JSON.stringify(updatedBatches))

    setSelectedBatch(null)
    setQualityNotes("")

    toast({
      title: `Quality Check ${status === "approved" ? "Approved" : "Rejected"}`,
      description: `Batch ${batchId} has been ${status}`,
    })
  }

  const pendingBatches = batches.filter((b) => b.status === "registered")
  const approvedBatches = batches.filter((b) => b.status === "approved")
  const rejectedBatches = batches.filter((b) => b.status === "rejected")

  const stats = {
    totalBatches: batches.length,
    pendingReview: pendingBatches.length,
    approved: approvedBatches.length,
    rejected: rejectedBatches.length,
  }

  return (
    <DashboardLayout title="FPO/Cooperative Dashboard">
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
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingReview}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approved}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejected}</div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Quality Checks */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Quality Checks</CardTitle>
            <CardDescription>Review and approve farmer submissions</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingBatches.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No batches pending review.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingBatches.map((batch) => (
                  <div key={batch.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{batch.cropName}</h3>
                        <p className="text-sm text-muted-foreground">
                          Batch ID: {batch.id} • Farmer: {batch.farmerId}
                        </p>
                      </div>
                      <StatusBadge status={batch.status} />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <span className="text-sm text-muted-foreground">Quantity</span>
                        <p className="font-medium">{batch.quantity} kg</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Grade</span>
                        <p className="font-medium">{batch.grade}</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Price</span>
                        <p className="font-medium">₹{batch.price}/kg</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Harvest Date</span>
                        <p className="font-medium">{new Date(batch.harvestDate).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button onClick={() => setSelectedBatch(batch)}>Review Quality</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Quality Check - {batch.cropName}</DialogTitle>
                          <DialogDescription>Review batch {batch.id} and provide quality assessment</DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Crop Name</Label>
                              <p className="font-medium">{batch.cropName}</p>
                            </div>
                            <div>
                              <Label>Quantity</Label>
                              <p className="font-medium">{batch.quantity} kg</p>
                            </div>
                            <div>
                              <Label>Grade</Label>
                              <p className="font-medium">{batch.grade}</p>
                            </div>
                            <div>
                              <Label>Price</Label>
                              <p className="font-medium">₹{batch.price}/kg</p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="notes">Quality Assessment Notes</Label>
                            <Textarea
                              id="notes"
                              value={qualityNotes}
                              onChange={(e) => setQualityNotes(e.target.value)}
                              placeholder="Enter quality assessment notes..."
                              rows={3}
                            />
                          </div>

                          <div className="flex gap-2">
                            <Button onClick={() => handleQualityCheck(batch.id, "approved")} className="flex-1">
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleQualityCheck(batch.id, "rejected")}
                              className="flex-1"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Decisions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Quality Decisions</CardTitle>
            <CardDescription>Your recent quality check decisions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...approvedBatches, ...rejectedBatches]
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .slice(0, 5)
                .map((batch) => (
                  <div key={batch.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{batch.cropName}</p>
                      <p className="text-sm text-muted-foreground">
                        Batch {batch.id} • {new Date(batch.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StatusBadge status={batch.status} />
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
