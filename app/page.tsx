"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LanguageSelector } from "@/components/language-selector"
import { useTranslation } from "@/lib/i18n"
import { Leaf, Shield, Truck, Store, Users, BarChart3 } from "lucide-react"

export default function HomePage() {
  const { user, language } = useAuth()
  const { t } = useTranslation(language)
  const router = useRouter()

  useEffect(() => {
    if (user) {
      router.push("/dashboard")
    }
  }, [user, router])

  const features = [
    {
      icon: Leaf,
      title: "Farm to Fork Tracking",
      description: "Complete transparency from farmer to consumer with blockchain verification",
    },
    {
      icon: Shield,
      title: "Immutable Records",
      description: "Tamper-proof blockchain technology ensures data integrity",
    },
    {
      icon: Truck,
      title: "Supply Chain Visibility",
      description: "Real-time tracking of produce through every stage of distribution",
    },
    {
      icon: Store,
      title: "Quality Assurance",
      description: "Verified quality checks and certifications at each step",
    },
    {
      icon: Users,
      title: "Multi-stakeholder Platform",
      description: "Connecting farmers, cooperatives, distributors, retailers, and consumers",
    },
    {
      icon: BarChart3,
      title: "Analytics & Insights",
      description: "Comprehensive reporting and analytics for better decision making",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Farm2Trust</span>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector />
            <Button onClick={() => router.push("/auth")} variant="outline">
              {t("auth.login")}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            Blockchain-Powered
            <span className="text-primary block">Supply Chain Transparency</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Revolutionizing agricultural supply chains with immutable blockchain technology, ensuring complete
            transparency from farm to consumer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => router.push("/auth")}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => router.push("/demo")}>
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 bg-card/20">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Complete Supply Chain Solution</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <feature.icon className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Supply Chain Flow */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
            {[
              { icon: Leaf, label: "Farmer", color: "text-green-400" },
              { icon: Users, label: "FPO/Cooperative", color: "text-blue-400" },
              { icon: Truck, label: "Distributor", color: "text-yellow-400" },
              { icon: Store, label: "Retailer", color: "text-purple-400" },
              { icon: Users, label: "Consumer", color: "text-pink-400" },
            ].map((step, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-card border-2 border-border flex items-center justify-center">
                    <step.icon className={`h-8 w-8 ${step.color}`} />
                  </div>
                  <span className="mt-2 text-sm font-medium">{step.label}</span>
                </div>
                {index < 4 && <div className="hidden lg:block h-px w-16 bg-gradient-to-r from-border to-primary/50" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 px-4">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2025 Farm2Trust. Revolutionizing agricultural supply chains with blockchain technology.</p>
        </div>
      </footer>
    </div>
  )
}
