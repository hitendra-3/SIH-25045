"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch, Bid, BiddingSession } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import { Gavel, Clock, TrendingUp, Users, IndianRupee } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface BiddingModalProps {
  isOpen: boolean
  onClose: () => void
  batch: ProduceBatch
  onBidPlaced: () => void
}

export function BiddingModal({ isOpen, onClose, batch, onBidPlaced }: BiddingModalProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [biddingSession, setBiddingSession] = useState<BiddingSession | null>(null)
  const [bidAmount, setBidAmount] = useState("")
  const [bidQuantity, setBidQuantity] = useState("")
  const [bidNotes, setBidNotes] = useState("")
  const [timeLeft, setTimeLeft] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    if (isOpen && batch) {
      loadBiddingSession()
    }
  }, [isOpen, batch])

  useEffect(() => {
    if (biddingSession && biddingSession.status === "active") {
      const timer = setInterval(() => {
        const now = new Date().getTime()
        const end = new Date(biddingSession.endsAt).getTime()
        const difference = end - now

        if (difference > 0) {
          const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
          const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
          const seconds = Math.floor((difference % (1000 * 60)) / 1000)
          setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
        } else {
          setTimeLeft("Expired")
          // Auto-close expired sessions
          if (biddingSession) {
            const updatedSession = { ...biddingSession, status: "closed" as const }
            setBiddingSession(updatedSession)
            saveBiddingSession(updatedSession)
          }
        }
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [biddingSession])

  const loadBiddingSession = () => {
    const sessions = JSON.parse(localStorage.getItem("farm2trust_bidding_sessions") || "[]") as BiddingSession[]
    let session = sessions.find((s) => s.batchId === batch.id)

    if (!session) {
      // Create new bidding session
      session = {
        id: `BID${Date.now()}`,
        batchId: batch.id,
        farmerId: batch.farmerId,
        startPrice: batch.price,
        bids: [],
        status: "active",
        endsAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
        createdAt: new Date().toISOString(),
      }
      sessions.push(session)
      localStorage.setItem("farm2trust_bidding_sessions", JSON.stringify(sessions))
    }

    setBiddingSession(session)
  }

  const saveBiddingSession = (session: BiddingSession) => {
    const sessions = JSON.parse(localStorage.getItem("farm2trust_bidding_sessions") || "[]") as BiddingSession[]
    const index = sessions.findIndex((s) => s.id === session.id)
    if (index !== -1) {
      sessions[index] = session
    } else {
      sessions.push(session)
    }
    localStorage.setItem("farm2trust_bidding_sessions", JSON.stringify(sessions))
  }

  const handlePlaceBid = async () => {
    if (!user || !biddingSession || !bidAmount || !bidQuantity) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    if (user.role !== "distributor" && user.role !== "retailer") {
      toast({
        title: "Access Denied",
        description: "Only distributors and retailers can place bids",
        variant: "destructive",
      })
      return
    }

    const amount = Number.parseFloat(bidAmount)
    const quantity = Number.parseInt(bidQuantity)

    if (amount <= (biddingSession.currentHighestBid?.amount || biddingSession.startPrice)) {
      toast({
        title: "Invalid Bid",
        description: "Bid amount must be higher than current highest bid",
        variant: "destructive",
      })
      return
    }

    if (quantity > batch.quantity) {
      toast({
        title: "Invalid Quantity",
        description: "Bid quantity cannot exceed available quantity",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // Create new bid
      const newBid: Bid = {
        id: `BID${Date.now()}`,
        batchId: batch.id,
        bidderId: user.id,
        bidderName: user.name,
        bidderRole: user.role as "distributor" | "retailer",
        amount,
        quantity,
        notes: bidNotes,
        status: "active",
        expiresAt: biddingSession.endsAt,
        createdAt: new Date().toISOString(),
      }

      // Add blockchain transaction
      const txHash = blockchain.addTransaction(user.name, "PLACE_BID", {
        batchId: batch.id,
        bidAmount: amount,
        quantity,
        bidder: user.name,
        bidderRole: user.role,
      })

      // Update bidding session
      const updatedSession = {
        ...biddingSession,
        currentHighestBid: newBid,
        bids: [...biddingSession.bids, newBid],
      }

      setBiddingSession(updatedSession)
      saveBiddingSession(updatedSession)

      // Clear form
      setBidAmount("")
      setBidQuantity("")
      setBidNotes("")

      toast({
        title: "Bid Placed Successfully! 🎯",
        description: `Your bid of ₹${amount.toLocaleString()}/kg has been recorded on the blockchain`,
      })

      onBidPlaced()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to place bid. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!biddingSession) return null

  const isExpired = new Date() > new Date(biddingSession.endsAt)
  const canBid =
    user &&
    (user.role === "distributor" || user.role === "retailer") &&
    !isExpired &&
    biddingSession.status === "active"
  const currentHighest = biddingSession.currentHighestBid
  const minBidAmount = currentHighest ? currentHighest.amount + 1 : biddingSession.startPrice + 1

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gavel className="h-5 w-5 text-primary" />
            Bidding for {batch.cropName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Batch Info */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Batch ID</p>
                <code className="text-sm font-mono">{batch.id}</code>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Grade</p>
                <p className="font-medium">{batch.grade}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Quantity</p>
                <p className="font-medium">{batch.quantity} kg</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Starting Price</p>
                <p className="font-medium">₹{biddingSession.startPrice}/kg</p>
              </div>
            </div>
          </div>

          {/* Bidding Status */}
          <div className="flex items-center justify-between p-4 bg-primary/10 rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <span className="font-medium">{isExpired ? "Bidding Closed" : `Time Remaining: ${timeLeft}`}</span>
            </div>
            <Badge variant={isExpired ? "destructive" : "default"}>{biddingSession.status.toUpperCase()}</Badge>
          </div>

          {/* Current Highest Bid */}
          {currentHighest && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-2 border-primary/20 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <span className="font-semibold text-green-600">Current Highest Bid</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Bidder</p>
                  <p className="font-medium">{currentHighest.bidderName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Role</p>
                  <Badge variant="outline">{currentHighest.bidderRole}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-bold text-green-600">₹{currentHighest.amount}/kg</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quantity</p>
                  <p className="font-medium">{currentHighest.quantity} kg</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Place Bid Form */}
          {canBid && (
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <IndianRupee className="h-4 w-4" />
                Place Your Bid
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="bidAmount">Bid Amount (₹/kg)</Label>
                  <Input
                    id="bidAmount"
                    type="number"
                    min={minBidAmount}
                    step="0.01"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    placeholder={`Min: ₹${minBidAmount}`}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Minimum bid: ₹{minBidAmount}/kg</p>
                </div>

                <div>
                  <Label htmlFor="bidQuantity">Quantity (kg)</Label>
                  <Input
                    id="bidQuantity"
                    type="number"
                    min="1"
                    max={batch.quantity}
                    value={bidQuantity}
                    onChange={(e) => setBidQuantity(e.target.value)}
                    placeholder={`Max: ${batch.quantity} kg`}
                  />
                </div>
              </div>

              <div className="mb-4">
                <Label htmlFor="bidNotes">Notes (Optional)</Label>
                <Textarea
                  id="bidNotes"
                  value={bidNotes}
                  onChange={(e) => setBidNotes(e.target.value)}
                  placeholder="Add any additional notes for your bid..."
                  rows={2}
                />
              </div>

              {bidAmount && bidQuantity && (
                <div className="bg-muted/50 rounded p-3 mb-4">
                  <p className="text-sm text-muted-foreground">Total Bid Amount:</p>
                  <p className="text-xl font-bold text-primary">
                    ₹{(Number.parseFloat(bidAmount) * Number.parseInt(bidQuantity)).toLocaleString()}
                  </p>
                </div>
              )}

              <Button onClick={handlePlaceBid} disabled={!bidAmount || !bidQuantity || isSubmitting} className="w-full">
                {isSubmitting ? "Placing Bid..." : "Place Bid"}
              </Button>
            </div>
          )}

          {/* Bid History */}
          {biddingSession.bids.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Bid History ({biddingSession.bids.length})
              </h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                <AnimatePresence>
                  {biddingSession.bids
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((bid, index) => (
                      <motion.div
                        key={bid.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded"
                      >
                        <div>
                          <p className="font-medium">{bid.bidderName}</p>
                          <p className="text-sm text-muted-foreground">
                            {bid.bidderRole} • {new Date(bid.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{bid.amount}/kg</p>
                          <p className="text-sm text-muted-foreground">{bid.quantity} kg</p>
                        </div>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {!canBid && !isExpired && (
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-muted-foreground">
                {user?.role === "farmer" ||
                user?.role === "fpo" ||
                user?.role === "consumer" ||
                user?.role === "government"
                  ? "Only distributors and retailers can place bids"
                  : "Please log in to place a bid"}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
