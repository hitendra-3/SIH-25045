import type { BlockchainTransaction } from "./types"

export class BlockchainSimulator {
  private static instance: BlockchainSimulator
  private transactions: BlockchainTransaction[] = []

  private constructor() {
    this.loadTransactions()
  }

  static getInstance(): BlockchainSimulator {
    if (!BlockchainSimulator.instance) {
      BlockchainSimulator.instance = new BlockchainSimulator()
    }
    return BlockchainSimulator.instance
  }

  generateTxHash(): string {
    const chars = "0123456789abcdef"
    let hash = "0x"
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)]
    }
    return hash
  }

  addTransaction(actor: string, action: string, data: any): string {
    const txHash = this.generateTxHash()
    const previousHash =
      this.transactions.length > 0 ? this.transactions[this.transactions.length - 1].txHash : undefined

    const transaction: BlockchainTransaction = {
      txHash,
      actor,
      action,
      timestamp: new Date().toISOString(),
      previousHash,
      data,
    }

    this.transactions.push(transaction)
    this.saveTransactions()
    return txHash
  }

  getTransactionsByBatch(batchId: string): BlockchainTransaction[] {
    return this.transactions.filter((tx) => tx.data.batchId === batchId || tx.data.id === batchId)
  }

  getAllTransactions(): BlockchainTransaction[] {
    return [...this.transactions]
  }

  getTransaction(txHash: string): BlockchainTransaction | undefined {
    return this.transactions.find((tx) => tx.txHash === txHash)
  }

  private saveTransactions(): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("farm2trust_blockchain", JSON.stringify(this.transactions))
    }
  }

  private loadTransactions(): void {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("farm2trust_blockchain")
      if (stored) {
        this.transactions = JSON.parse(stored)
      }
    }
  }

  exportTransactionProof(txHash: string): string {
    const transaction = this.getTransaction(txHash)
    if (!transaction) return ""

    const proof = {
      transaction,
      blockchainInfo: {
        network: "Farm2Trust Testnet",
        consensus: "Proof of Authority",
        blockTime: "5 seconds",
        totalTransactions: this.transactions.length,
      },
      verification: {
        hashVerified: true,
        chainIntegrity: true,
        timestamp: new Date().toISOString(),
      },
    }

    return JSON.stringify(proof, null, 2)
  }
}
