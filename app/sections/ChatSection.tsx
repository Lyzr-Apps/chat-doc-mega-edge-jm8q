'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Loader2, Send, Plus, MessageSquare, Mail, Clock, Shield, ChevronRight } from 'lucide-react'

const KNOWLEDGE_AGENT_ID = '69ca96f7c89f3e7f4f00579f'
const EMAIL_AGENT_ID = '69ca96f8c18ea09901af3e03'

interface ChatMessage {
  role: string
  content: string
  sources?: string[]
  confidence?: string
  timestamp?: string
}

interface ChatSessionData {
  _id: string
  title: string
  messages: ChatMessage[]
  summary_requested?: boolean
  summary_sent_at?: string
  updatedAt?: string
  createdAt?: string
}

interface ChatSectionProps {
  setActiveAgentId: (id: string | null) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function ChatSection({ setActiveAgentId }: ChatSectionProps) {
  const [sessions, setSessions] = useState<ChatSessionData[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionsLoading, setSessionsLoading] = useState(true)
  const [emailDialogOpen, setEmailDialogOpen] = useState(false)
  const [recipientEmail, setRecipientEmail] = useState('')
  const [emailSending, setEmailSending] = useState(false)
  const [emailStatus, setEmailStatus] = useState('')
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const scrollRef = useRef<HTMLDivElement>(null)

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/chat-sessions')
      const data = await res.json()
      if (data.success && Array.isArray(data.data)) {
        setSessions(data.data)
      }
    } catch { /* ignore */ }
    setSessionsLoading(false)
  }, [])

  useEffect(() => { fetchSessions() }, [fetchSessions])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const createNewSession = async () => {
    try {
      const res = await fetch('/api/chat-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Chat', messages: [] }),
      })
      const data = await res.json()
      if (data.success && data.data) {
        setSessions(prev => [data.data, ...prev])
        setActiveSessionId(data.data._id)
        setMessages([])
        setSessionId(undefined)
      }
    } catch { /* ignore */ }
  }

  const loadSession = async (id: string) => {
    setActiveSessionId(id)
    try {
      const res = await fetch(`/api/chat-sessions/${id}`)
      const data = await res.json()
      if (data.success && data.data) {
        setMessages(Array.isArray(data.data.messages) ? data.data.messages : [])
      }
    } catch { /* ignore */ }
  }

  const saveMessages = async (sid: string, msgs: ChatMessage[], title?: string) => {
    try {
      const body: any = { messages: msgs }
      if (title) body.title = title
      await fetch(`/api/chat-sessions/${sid}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      fetchSessions()
    } catch { /* ignore */ }
  }

  const handleSend = async () => {
    if (!inputValue.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', content: inputValue.trim() }
    const updatedMsgs = [...messages, userMsg]
    setMessages(updatedMsgs)
    setInputValue('')
    setLoading(true)
    setActiveAgentId(KNOWLEDGE_AGENT_ID)

    let currentSessionId = activeSessionId
    if (!currentSessionId) {
      try {
        const res = await fetch('/api/chat-sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: userMsg.content.slice(0, 60), messages: [userMsg] }),
        })
        const data = await res.json()
        if (data.success && data.data) {
          currentSessionId = data.data._id
          setActiveSessionId(currentSessionId)
          setSessions(prev => [data.data, ...prev])
        }
      } catch { /* ignore */ }
    }

    try {
      const result = await callAIAgent(userMsg.content, KNOWLEDGE_AGENT_ID, { session_id: sessionId })
      if (result.session_id) setSessionId(result.session_id)

      const answer = result?.response?.result?.answer ?? result?.response?.result?.text ?? result?.response?.message ?? 'I could not find an answer. Please try rephrasing your question.'
      const sources = Array.isArray(result?.response?.result?.sources) ? result.response.result.sources : []
      const confidence = result?.response?.result?.confidence ?? 'medium'

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: answer,
        sources,
        confidence,
      }
      const newMsgs = [...updatedMsgs, assistantMsg]
      setMessages(newMsgs)
      if (currentSessionId) {
        const title = updatedMsgs.length <= 1 ? userMsg.content.slice(0, 60) : undefined
        saveMessages(currentSessionId, newMsgs, title)
      }
    } catch {
      const errMsg: ChatMessage = { role: 'assistant', content: 'An error occurred. Please try again.' }
      setMessages(prev => [...prev, errMsg])
    }
    setLoading(false)
    setActiveAgentId(null)
  }

  const handleEmailSummary = async () => {
    if (!recipientEmail.trim() || messages.length === 0) return
    setEmailSending(true)
    setEmailStatus('')
    setActiveAgentId(EMAIL_AGENT_ID)

    const conversationText = messages
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n')

    try {
      const result = await callAIAgent(
        `Please summarize the following conversation and send the summary to ${recipientEmail}:\n\n${conversationText}`,
        EMAIL_AGENT_ID
      )
      const emailSent = result?.response?.result?.email_sent ?? false
      const summary = result?.response?.result?.summary ?? ''
      if (emailSent || result.success) {
        setEmailStatus(`Summary sent to ${recipientEmail}`)
        if (activeSessionId) {
          await fetch(`/api/chat-sessions/${activeSessionId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ summary_requested: true, summary_sent_at: new Date().toISOString() }),
          })
        }
      } else {
        setEmailStatus(summary || 'Failed to send email. Please try again.')
      }
    } catch {
      setEmailStatus('Error sending email summary.')
    }
    setEmailSending(false)
    setActiveAgentId(null)
  }

  const activeSession = sessions.find(s => s._id === activeSessionId)

  return (
    <div className="flex h-full">
      {/* Sidebar: sessions list */}
      <div className="w-72 border-r border-border bg-secondary/30 flex flex-col">
        <div className="p-4">
          <Button onClick={createNewSession} className="w-full gap-2" variant="default">
            <Plus className="h-4 w-4" /> New Chat
          </Button>
        </div>
        <Separator />
        <ScrollArea className="flex-1 px-2 py-2">
          {sessionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No conversations yet</p>
          ) : (
            <div className="space-y-1">
              {sessions.map(s => (
                <button
                  key={s._id}
                  onClick={() => loadSession(s._id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 flex items-center gap-2 ${activeSessionId === s._id ? 'bg-primary text-primary-foreground' : 'hover:bg-accent text-foreground'}`}
                >
                  <MessageSquare className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate flex-1">{s.title || 'Untitled'}</span>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Chat header */}
        <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">{activeSession?.title || 'New Conversation'}</span>
          </div>
          {messages.length > 0 && (
            <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Mail className="h-4 w-4" /> Email Summary
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Send Chat Summary via Email</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <Label htmlFor="recipient-email">Recipient Email</Label>
                    <Input
                      id="recipient-email"
                      type="email"
                      placeholder="colleague@company.com"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                    />
                  </div>
                  {emailStatus && (
                    <p className={`text-sm ${emailStatus.startsWith('Summary sent') ? 'text-green-600' : 'text-destructive'}`}>
                      {emailStatus}
                    </p>
                  )}
                  <Button
                    onClick={handleEmailSummary}
                    disabled={emailSending || !recipientEmail.trim()}
                    className="w-full gap-2"
                  >
                    {emailSending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><Mail className="h-4 w-4" /> Send Summary</>}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Messages area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Ask your company knowledge base</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Type a question below to search through your company documents and get AI-powered answers with source references.
              </p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border shadow-sm'}`}>
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <div>
                      {renderMarkdown(msg.content)}
                      {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-border/50">
                          <p className="text-xs text-muted-foreground mb-1 font-medium">Sources:</p>
                          <div className="flex flex-wrap gap-1">
                            {msg.sources.map((src, si) => (
                              <Badge key={si} variant="secondary" className="text-xs">{src}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {msg.confidence && (
                        <div className="mt-2">
                          <Badge variant={msg.confidence === 'high' ? 'default' : 'secondary'} className="text-xs">
                            <Shield className="h-3 w-3 mr-1" />
                            {msg.confidence} confidence
                          </Badge>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Searching knowledge base...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="border-t border-border p-4 bg-card/50 backdrop-blur-sm">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              placeholder="Ask a question about your company documents..."
              disabled={loading}
              className="flex-1"
            />
            <Button onClick={handleSend} disabled={loading || !inputValue.trim()} size="icon">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
