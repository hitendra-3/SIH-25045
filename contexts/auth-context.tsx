"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { User, Language } from "@/lib/types"
import { loadDemoData } from "@/lib/demo-data"

interface AuthContextType {
  user: User | null
  language: Language
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  register: (userData: Omit<User, "id" | "createdAt">) => Promise<boolean>
  setLanguage: (lang: Language) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [language, setLanguageState] = useState<Language>("en")

  useEffect(() => {
    // Load saved auth state
    const savedUser = localStorage.getItem("farm2trust_user")
    const savedLanguage = localStorage.getItem("farm2trust_language")

    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }

    if (savedLanguage) {
      setLanguageState(savedLanguage as Language)
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    const { users } = loadDemoData()
    const foundUser = users.find((u) => u.email === email && u.password === password)

    if (foundUser) {
      setUser(foundUser)
      localStorage.setItem("farm2trust_user", JSON.stringify(foundUser))
      return true
    }

    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("farm2trust_user")
  }

  const register = async (userData: Omit<User, "id" | "createdAt">): Promise<boolean> => {
    const { users } = loadDemoData()

    // Check if user already exists
    if (users.find((u) => u.email === userData.email)) {
      return false
    }

    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }

    const updatedUsers = [...users, newUser]
    localStorage.setItem("farm2trust_users", JSON.stringify(updatedUsers))

    setUser(newUser)
    localStorage.setItem("farm2trust_user", JSON.stringify(newUser))

    return true
  }

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("farm2trust_language", lang)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        language,
        login,
        logout,
        register,
        setLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
