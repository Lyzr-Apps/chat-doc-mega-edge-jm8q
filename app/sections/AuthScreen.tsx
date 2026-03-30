'use client'

import React, { useState } from 'react'
import { LoginForm, RegisterForm } from 'lyzr-architect/client'
import { Card, CardContent } from '@/components/ui/card'

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login')

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Company Knowledge Chat</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {mode === 'login' ? 'Sign in to access your workspace' : 'Create your account to get started'}
          </p>
        </div>
        <Card className="border border-border shadow-md bg-card/75 backdrop-blur-lg">
          <CardContent className="pt-6">
            {mode === 'login' ? (
              <LoginForm onSwitchToRegister={() => setMode('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setMode('login')} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
