"use client"

import { useState, useEffect } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { ProduceBatch } from "@/lib/types"
import { BlockchainSimulator } from "@/lib/blockchain"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { TrendingUp, Users, Package, AlertTriangle, Download } from "lucide-react"

export default function GovernmentDashboard() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [batches, setBatches] = useState<ProduceBatch[]>([])
  const [transactions, setTransactions] = useState<any[]>([])

  const blockchain = BlockchainSimulator.getInstance()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const stored = localStorage.getItem("farm2trust_batches")
    if (stored) {
      setBatches(JSON.parse(stored))
    }

    const allTransactions = blockchain.getAllTransactions()
    setTransactions(allTransactions)
  }

  const exportReport = () => {
    const reportData = {
      summary: {
        totalBatches: batches.length,
        totalTransactions: transactions.length,
        totalFarmers: new Set(batches.map((b) => b.farmerId)).size,
        totalValue: batches.reduce((sum, b) => sum + b.price * b.quantity, 0),
      },
      batches,
      transactions,
      generatedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `farm2trust-report-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Report Exported",
      description: "Government report has been downloaded",
    })
  }

  // Analytics data
  const statusData = [
    { name: "Registered", value: batches.filter((b) => b.status === "registered").length, color: "#3b82f6" },
    { name: "Approved", value: batches.filter((b) => b.status === "approved").length, color: "#10b981" },
    { name: "In Transit", value: batches.filter((b) => b.status === "in-transit").length, color: "#f59e0b" },
    { name: "At Retailer", value: batches.filter((b) => b.status === "at-retailer").length, color: "#8b5cf6" },
    { name: "Sold", value: batches.filter((b) => b.status === "sold").length, color: "#06b6d4" },
    { name: "Rejected", value: batches.filter((b) => b.status === "rejected").length, color: "#ef4444" },
  ]

  const cropData = batches.reduce((acc, batch) => {
    const existing = acc.find((item) => item.name === batch.cropName)
    if (existing) {
      existing.quantity += batch.quantity
      existing.value += batch.price * batch.quantity
    } else {
      acc.push({
        name: batch.cropName,
        quantity: batch.quantity,
        value: batch.price * batch.quantity,
      })
    }
    return acc
  }, [] as any[])

  const transactionData = transactions
    .reduce((acc, tx) => {
      const date = new Date(tx.timestamp).toLocaleDateString()
      const existing = acc.find((item) => item.date === date)
      if (existing) {
        existing.count += 1
      } else {
        acc.push({ date, count: 1 })
      }
      return acc
    }, [] as any[])
    .slice(-7) // Last 7 days

  const stats = {
    totalBatches: batches.length,
    totalFarmers: new Set(batches.map((b) => b.farmerId)).size,
    totalTransactions: transactions.length,
    totalValue: batches.reduce((sum, b) => sum + b.price * b.quantity, 0),
    avgFarmerEarnings:
      batches.length > 0
        ? batches.reduce((sum, b) => sum + b.price * b.quantity, 0) / new Set(batches.map((b) => b.farmerId)).size
        : 0,
    suspiciousActivity: 0, // Mock data
  }

  return (
    <DashboardLayout title="Government Analytics Dashboard">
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
              <p className="text-xs text-muted-foreground">Across all supply chain stages</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Farmers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFarmers}</div>
              <p className="text-xs text-muted-foreground">Registered on platform</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalValue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total agricultural value</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blockchain Txns</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTransactions}</div>
              <p className="text-xs text-muted-foreground">Immutable records</p>
            </CardContent>
          </Card>
        </div>

        {/* Export Report */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Government Oversight</CardTitle>
                <CardDescription>Export comprehensive reports and analytics</CardDescription>
              </div>
              <Button onClick={exportReport}>
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Supply Chain Status */}
          <Card>
            <CardHeader>
              <CardTitle>Supply Chain Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Crop Production */}
          <Card>
            <CardHeader>
              <CardTitle>Crop Production Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={cropData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Transaction Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Transaction Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={transactionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Crop Value */}
          <Card>
            <CardHeader>
              <CardTitle>Crop Value Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={cropData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, "Value"]} />
                  <Bar dataKey="value" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Blockchain Transactions</CardTitle>
            <CardDescription>Latest activity across the supply chain</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions
                .slice(-10)
                .reverse()
                .map((tx, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{tx.action.replace("_", " ")}</p>
                      <p className="text-sm text-muted-foreground">
                        by {tx.actor} • {new Date(tx.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <code className="text-xs bg-muted px-2 py-1 rounded">{tx.txHash.substring(0, 12)}...</code>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
