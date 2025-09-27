"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle, Download, Share2, Package } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

interface PaymentSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  purchaseDetails: {
    productName: string
    quantity: number
    totalAmount: number
    batchId: string
    txHash: string
  }
}

export function PaymentSuccessModal({ isOpen, onClose, purchaseDetails }: PaymentSuccessModalProps) {
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true)
      const timer = setTimeout(() => setShowConfetti(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleDownloadReceipt = () => {
    const receipt = `
Farm2Trust Purchase Receipt
==========================
Product: ${purchaseDetails.productName}
Quantity: ${purchaseDetails.quantity} kg
Total Amount: ₹${purchaseDetails.totalAmount.toLocaleString()}
Batch ID: ${purchaseDetails.batchId}
Transaction Hash: ${purchaseDetails.txHash}
Date: ${new Date().toLocaleString()}

Thank you for choosing Farm2Trust!
Blockchain-verified fresh produce from farm to fork.
    `

    const blob = new Blob([receipt], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `farm2trust-receipt-${purchaseDetails.batchId}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <div className="relative overflow-hidden">
          {/* Confetti Animation */}
          <AnimatePresence>
            {showConfetti && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-primary rounded-full"
                    initial={{
                      x: Math.random() * 400,
                      y: -10,
                      rotate: 0,
                      scale: 0,
                    }}
                    animate={{
                      y: 400,
                      rotate: 360,
                      scale: [0, 1, 0],
                    }}
                    transition={{
                      duration: 3,
                      delay: Math.random() * 0.5,
                      ease: "easeOut",
                    }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          <div className="text-center py-8">
            {/* Success Icon with Animation */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 10,
                delay: 0.2,
              }}
              className="mx-auto mb-6"
            >
              <div className="relative">
                <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 1] }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="absolute inset-0 rounded-full border-4 border-green-500/30"
                />
              </div>
            </motion.div>

            {/* Success Message */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Payment Successful! 🎉</h2>
              <p className="text-muted-foreground mb-6">
                Your purchase has been confirmed and recorded on the blockchain
              </p>
            </motion.div>

            {/* Purchase Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-muted/50 rounded-lg p-4 mb-6 text-left"
            >
              <div className="flex items-center gap-2 mb-3">
                <Package className="h-5 w-5 text-primary" />
                <span className="font-semibold">Purchase Details</span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Product:</span>
                  <span className="font-medium">{purchaseDetails.productName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Quantity:</span>
                  <span className="font-medium">{purchaseDetails.quantity} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount:</span>
                  <span className="font-bold text-green-600">₹{purchaseDetails.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Batch ID:</span>
                  <code className="text-xs bg-background px-2 py-1 rounded">{purchaseDetails.batchId}</code>
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="space-y-3"
            >
              <div className="flex gap-2">
                <Button onClick={handleDownloadReceipt} variant="outline" className="flex-1 bg-transparent">
                  <Download className="h-4 w-4 mr-2" />
                  Download Receipt
                </Button>
                <Button
                  onClick={() => {
                    navigator.share?.({
                      title: "Farm2Trust Purchase",
                      text: `I just bought ${purchaseDetails.quantity}kg of ${purchaseDetails.productName} using blockchain-verified Farm2Trust!`,
                    })
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>

              <Button onClick={onClose} className="w-full">
                Continue Shopping
              </Button>
            </motion.div>

            {/* Blockchain Verification */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-6 p-3 bg-primary/10 rounded-lg"
            >
              <p className="text-xs text-muted-foreground">🔒 This transaction is secured by blockchain technology</p>
              <code className="text-xs text-primary break-all">TX: {purchaseDetails.txHash}</code>
            </motion.div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
