"use client"

import { useState } from "react"
import Login from "@/components/Login"
import Dashboard from "@/components/Dashboard"
import WasteDetector from "@/components/WasteDetector"
import Navbar from "@/components/Navbar"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentPage, setCurrentPage] = useState<"dashboard" | "detector">("dashboard")

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onLogout={() => setIsLoggedIn(false)} currentPage={currentPage} onNavigate={setCurrentPage} />
      {currentPage === "dashboard" ? <Dashboard /> : <WasteDetector />}
    </div>
  )
}
