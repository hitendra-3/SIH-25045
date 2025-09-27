"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LanguageSelector } from "@/components/language-selector"
import { useTranslation } from "@/lib/i18n"
import { useToast } from "@/hooks/use-toast"
import { Leaf, Eye, EyeOff } from "lucide-react"
import type { UserRole } from "@/lib/types"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "farmer" as UserRole,
    phone: "",
    address: "",
  })

  const { login, register, language } = useAuth()
  const { t } = useTranslation(language)
  const { toast } = useToast()
  const router = useRouter()

  const demoAccounts = [
    { email: "farmer.ram@demo.com", password: "Farmer@123", role: "Farmer" },
    { email: "fpo.sunrise@demo.com", password: "FPO@123", role: "FPO/Cooperative" },
    { email: "distributor.agro@demo.com", password: "Distributor@123", role: "Distributor" },
    { email: "retailer.freshmart@demo.com", password: "Retail@123", role: "Retailer" },
    { email: "consumer.priya@demo.com", password: "Consumer@123", role: "Consumer" },
    { email: "gov.admin@demo.com", password: "Gov@123", role: "Government" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (isLogin) {
        const success = await login(formData.email, formData.password)
        if (success) {
          toast({
            title: "Login Successful",
            description: "Welcome to Farm2Trust!",
          })
          router.push("/dashboard")
        } else {
          toast({
            title: "Login Failed",
            description: "Invalid email or password",
            variant: "destructive",
          })
        }
      } else {
        const success = await register(formData)
        if (success) {
          toast({
            title: "Registration Successful",
            description: "Welcome to Farm2Trust!",
          })
          router.push("/dashboard")
        } else {
          toast({
            title: "Registration Failed",
            description: "User already exists or invalid data",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleDemoLogin = async (email: string, password: string) => {
    const success = await login(email, password)
    if (success) {
      toast({
        title: "Demo Login Successful",
        description: "Welcome to Farm2Trust Demo!",
      })
      router.push("/dashboard")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
              <Leaf className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold">Farm2Trust</span>
          </div>
          <div className="flex justify-center mb-4">
            <LanguageSelector />
          </div>
        </div>

        {/* Auth Form */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>{isLogin ? t("auth.login") : t("auth.register")}</CardTitle>
            <CardDescription>
              {isLogin ? "Enter your credentials to access your dashboard" : "Create a new account to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">{t("auth.role")}</Label>
                    <Select
                      value={formData.role}
                      onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="farmer">{t("role.farmer")}</SelectItem>
                        <SelectItem value="fpo">{t("role.fpo")}</SelectItem>
                        <SelectItem value="distributor">{t("role.distributor")}</SelectItem>
                        <SelectItem value="retailer">{t("role.retailer")}</SelectItem>
                        <SelectItem value="consumer">{t("role.consumer")}</SelectItem>
                        <SelectItem value="government">{t("role.government")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                </>
              )}

              <Button type="submit" className="w-full">
                {isLogin ? t("auth.login") : t("auth.register")}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <Button variant="link" onClick={() => setIsLogin(!isLogin)} className="text-sm">
                {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
              </Button>
            </div>

            <div className="mt-4">
              <Button variant="outline" onClick={() => setShowDemo(!showDemo)} className="w-full">
                {showDemo ? "Hide Demo Accounts" : "Show Demo Accounts"}
              </Button>

              {showDemo && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-muted-foreground text-center">Click any demo account to login:</p>
                  {demoAccounts.map((account, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDemoLogin(account.email, account.password)}
                      className="w-full justify-start text-left"
                    >
                      <div>
                        <div className="font-medium">{account.role}</div>
                        <div className="text-xs text-muted-foreground">{account.email}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
