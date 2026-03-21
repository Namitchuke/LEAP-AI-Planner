import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'

export default function Layout() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D1117' }}>
      <Header />
      <main className="pt-20">
        <Outlet />
      </main>
    </div>
  )
}
