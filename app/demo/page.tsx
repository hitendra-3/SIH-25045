"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PaymentSuccessModal } from "@/components/payment-success-modal"
import { BiddingModal } from "@/components/bidding-modal"
import { useRouter } from "next/navigation"
import { ArrowLeft, CreditCard, Gavel, Sparkles } from "lucide-react"

export default function DemoPage() {
  const router = useRouter()
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false)
  const [showBiddingModal, setShowBiddingModal] = useState(false)

  const demoPaymentDetails = {
    productName: "Organic Tomatoes",
    quantity: 5,
    totalAmount: 750,
    batchId: "BATCH001",
    txHash: "0x1234567890abcdef1234567890abcdef12345678",
  }

  const demoBatch = {
    id: "BATCH001",
    farmerId: "farmer-1",
    cropName: "Organic Tomatoes",
    quantity: 100,
    grade: "A",
    price: 150,
    harvestDate: new Date().toISOString(),
    images: [],
    location: {
      lat: 20.5937,
      lng: 78.9629,
      address: "Bhubaneswar, Odisha, India",
    },
    status: "approved" as const,
    transactions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.push("/")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4 flex items-center justify-center gap-2">
              <Sparkles className="h-8 w-8 text-primary" />
              Farm2Trust Demo
            </h1>
            <p className="text-muted-foreground text-lg">
              Experience the enhanced features of our blockchain supply chain platform
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Payment Success Demo */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-green-500" />
                Payment Success Animation
              </CardTitle>
              <CardDescription>Experience our beautiful payment success flow with confetti animation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Demo Purchase:</h4>
                  <div className="text-sm space-y-1">
                    <p>
                      <strong>Product:</strong> {demoPaymentDetails.productName}
                    </p>
                    <p>
                      <strong>Quantity:</strong> {demoPaymentDetails.quantity} kg
                    </p>
                    <p>
                      <strong>Total:</strong> ₹{demoPaymentDetails.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <Button onClick={() => setShowPaymentSuccess(true)} className="w-full">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Trigger Payment Success
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Bidding System Demo */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5 text-blue-500" />
                Bidding System
              </CardTitle>
              <CardDescription>Try our competitive bidding system for distributors and retailers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2">Demo Batch:</h4>
                  <div className="text-sm space-y-1">
                    <p>
                      <strong>Product:</strong> {demoBatch.cropName}
                    </p>
                    <p>
                      <strong>Grade:</strong> {demoBatch.grade}
                    </p>
                    <p>
                      <strong>Quantity:</strong> {demoBatch.quantity} kg
                    </p>
                    <p>
                      <strong>Starting Price:</strong> ₹{demoBatch.price}/kg
                    </p>
                  </div>
                  <Badge className="mt-2" variant="outline">
                    {demoBatch.status}
                  </Badge>
                </div>

                <Button onClick={() => setShowBiddingModal(true)} className="w-full" variant="outline">
                  <Gavel className="h-4 w-4 mr-2" />
                  Open Bidding Interface
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Features Overview */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Enhanced Features</CardTitle>
              <CardDescription>New improvements to the Farm2Trust platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-green-600">✨ Payment Success Animation</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Confetti celebration animation</li>
                    <li>• Downloadable receipt generation</li>
                    <li>• Social sharing functionality</li>
                    <li>• Blockchain transaction verification</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-blue-600">🎯 Competitive Bidding System</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Real-time bidding for distributors & retailers</li>
                    <li>• Live countdown timers</li>
                    <li>• Bid history tracking</li>
                    <li>• Blockchain-recorded bid transactions</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Demo Modals */}
        <PaymentSuccessModal
          isOpen={showPaymentSuccess}
          onClose={() => setShowPaymentSuccess(false)}
          purchaseDetails={demoPaymentDetails}
        />

        <BiddingModal
          isOpen={showBiddingModal}
          onClose={() => setShowBiddingModal(false)}
          batch={demoBatch}
          onBidPlaced={() => {}}
        />
      </div>
    </div>
  )
}
