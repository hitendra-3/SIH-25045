"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import FarmerDashboard from "@/components/dashboards/farmer-dashboard"
import FPODashboard from "@/components/dashboards/fpo-dashboard"
import DistributorDashboard from "@/components/dashboards/distributor-dashboard"
import RetailerDashboard from "@/components/dashboards/retailer-dashboard"
import ConsumerDashboard from "@/components/dashboards/consumer-dashboard"
import GovernmentDashboard from "@/components/dashboards/government-dashboard"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push("/auth")
    }
  }, [user, router])

  if (!user) {
    return null
  }

  const dashboardComponents = {
    farmer: FarmerDashboard,
    fpo: FPODashboard,
    distributor: DistributorDashboard,
    retailer: RetailerDashboard,
    consumer: ConsumerDashboard,
    government: GovernmentDashboard,
  }

  const DashboardComponent = dashboardComponents[user.role]

  return <DashboardComponent />
}
