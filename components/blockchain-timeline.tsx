"use client"

import type { BlockchainTransaction } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { BlockchainSimulator } from "@/lib/blockchain"

interface BlockchainTimelineProps {
  transactions: BlockchainTransaction[]
}

export function BlockchainTimeline({ transactions }: BlockchainTimelineProps) {
  const blockchain = BlockchainSimulator.getInstance()

  const downloadProof = (txHash: string) => {
    const proof = blockchain.exportTransactionProof(txHash)
    const blob = new Blob([proof], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transaction-proof-${txHash.substring(0, 8)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="h-2 w-2 bg-primary rounded-full blockchain-pulse" />
          Blockchain Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((tx, index) => (
            <div key={tx.txHash} className="flex items-start gap-4 p-4 border rounded-lg">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <div className="h-3 w-3 bg-primary rounded-full" />
                </div>
                {index < transactions.length - 1 && <div className="h-8 w-px bg-border ml-4 mt-2" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">{tx.action.replace("_", " ")}</Badge>
                  <span className="text-sm text-muted-foreground">{new Date(tx.timestamp).toLocaleString()}</span>
                </div>

                <p className="text-sm mb-2">
                  <span className="font-medium">{tx.actor}</span> performed {tx.action.toLowerCase().replace("_", " ")}
                </p>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <code className="bg-muted px-2 py-1 rounded">{tx.txHash.substring(0, 16)}...</code>
                  <Button variant="ghost" size="sm" onClick={() => downloadProof(tx.txHash)} className="h-6 px-2">
                    <Download className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
