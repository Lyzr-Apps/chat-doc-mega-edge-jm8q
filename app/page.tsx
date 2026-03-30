'use client'

import React, { useState } from 'react'
import { AuthProvider, ProtectedRoute, UserMenu } from 'lyzr-architect/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { MessageSquare, BookOpen, Shield, Database, Loader2 } from 'lucide-react'

import AuthScreen from './sections/AuthScreen'
import ChatSection from './sections/ChatSection'
import KnowledgeBaseSection from './sections/KnowledgeBaseSection'
import AdminSection from './sections/AdminSection'

const THEME_VARS = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--card': '0 0% 98%',
  '--card-foreground': '222 47% 11%',
  '--primary': '222 47% 11%',
  '--primary-foreground': '210 40% 98%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--accent': '210 40% 92%',
  '--muted': '210 40% 94%',
  '--muted-foreground': '215 16% 47%',
  '--border': '214 32% 91%',
  '--input': '214 32% 85%',
  '--destructive': '0 84% 60%',
  '--ring': '222 47% 11%',
  '--radius': '0.875rem',
  '--sidebar-background': '210 40% 97%',
  '--sidebar-border': '214 32% 91%',
} as React.CSSProperties

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

type NavItem = 'chat' | 'knowledge' | 'admin'

const NAV_ITEMS: { key: NavItem; label: string; icon: React.ReactNode }[] = [
  { key: 'chat', label: 'Chat', icon: <MessageSquare className="h-4 w-4" /> },
  { key: 'knowledge', label: 'Knowledge Base', icon: <BookOpen className="h-4 w-4" /> },
  { key: 'admin', label: 'Admin', icon: <Shield className="h-4 w-4" /> },
]

const AGENTS = [
  { id: '69ca96f7c89f3e7f4f00579f', name: 'Knowledge Chat Agent', purpose: 'Searches company documents to answer questions' },
  { id: '69ca96f8c18ea09901af3e03', name: 'Chat Summary & Email Agent', purpose: 'Summarizes conversations and sends via Gmail' },
]

function AppContent() {
  const [activeNav, setActiveNav] = useState<NavItem>('chat')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  return (
    <div className="min-h-screen flex bg-background text-foreground font-sans" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
      {/* Left navigation sidebar */}
      <div className="w-60 border-r border-border flex flex-col" style={{ background: 'hsl(var(--sidebar-background))' }}>
        <div className="p-4">
          <h1 className="text-base font-semibold text-foreground tracking-tight">Knowledge Chat</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Company AI Assistant</p>
        </div>
        <Separator />
        <nav className="flex-1 p-2 space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => setActiveNav(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${activeNav === item.key ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground hover:bg-accent'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Agent status */}
        <div className="p-4 border-t border-border space-y-2">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agents</p>
          {AGENTS.map(agent => (
            <div key={agent.id} className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">{agent.name}</p>
                <p className="text-xs text-muted-foreground truncate">{agent.purpose}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top header */}
        <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {activeNav === 'chat' && 'Chat with your company knowledge base'}
              {activeNav === 'knowledge' && 'Manage knowledge base documents'}
              {activeNav === 'admin' && 'System administration'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {activeAgentId && (
              <Badge variant="secondary" className="text-xs gap-1">
                <Loader2 className="h-3 w-3 animate-spin" /> Processing
              </Badge>
            )}
            <UserMenu />
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-hidden">
          {activeNav === 'chat' && <ChatSection setActiveAgentId={setActiveAgentId} />}
          {activeNav === 'knowledge' && <KnowledgeBaseSection />}
          {activeNav === 'admin' && <AdminSection />}
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
        <AuthProvider>
          <ProtectedRoute unauthenticatedFallback={<AuthScreen />}>
            <AppContent />
          </ProtectedRoute>
        </AuthProvider>
      </div>
    </ErrorBoundary>
  )
}
