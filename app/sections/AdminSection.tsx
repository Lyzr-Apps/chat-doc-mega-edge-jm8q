'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Users } from 'lucide-react'

export default function AdminSection() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <Shield className="h-5 w-5" /> Admin Panel
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Manage application settings and users.</p>
      </div>

      <Card className="border border-border bg-card/75 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4" /> User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-3">
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              User management is handled through the authentication system.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <Badge variant="secondary">Authentication enabled</Badge>
              <Badge variant="secondary">Row-level security active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border border-border bg-card/75 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-base">System Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-secondary/30">
              <p className="text-xs text-muted-foreground">Knowledge Chat Agent</p>
              <p className="text-sm font-medium mt-1">Active</p>
              <Badge variant="default" className="text-xs mt-1">claude-sonnet-4-6</Badge>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <p className="text-xs text-muted-foreground">Email Summary Agent</p>
              <p className="text-sm font-medium mt-1">Active</p>
              <Badge variant="default" className="text-xs mt-1">claude-sonnet-4-6 + Gmail</Badge>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <p className="text-xs text-muted-foreground">Knowledge Base</p>
              <p className="text-sm font-medium mt-1">Company Documents</p>
              <Badge variant="secondary" className="text-xs mt-1">RAG enabled</Badge>
            </div>
            <div className="p-3 rounded-lg bg-secondary/30">
              <p className="text-xs text-muted-foreground">Database</p>
              <p className="text-sm font-medium mt-1">MongoDB</p>
              <Badge variant="secondary" className="text-xs mt-1">RLS protected</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
