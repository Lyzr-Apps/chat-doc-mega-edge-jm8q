'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'
import type { RAGDocument } from '@/lib/ragKnowledgeBase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Upload, Trash2, FileText, File, AlertCircle } from 'lucide-react'

const RAG_ID = '69ca96e258da8006ab0dfb37'

export default function KnowledgeBaseSection() {
  const [documents, setDocuments] = useState<RAGDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchDocs = useCallback(async () => {
    setLoading(true)
    try {
      const result = await getDocuments(RAG_ID)
      if (result.success && Array.isArray(result.documents)) {
        setDocuments(result.documents)
      }
    } catch { /* ignore */ }
    setLoading(false)
  }, [])

  useEffect(() => { fetchDocs() }, [fetchDocs])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setStatusMsg('')
    setErrorMsg('')
    try {
      const result = await uploadAndTrainDocument(RAG_ID, file)
      if (result.success) {
        setStatusMsg(`"${file.name}" uploaded and training started.`)
        fetchDocs()
      } else {
        setErrorMsg(result.error || 'Upload failed.')
      }
    } catch {
      setErrorMsg('Network error during upload.')
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (fileName: string) => {
    setDeleting(fileName)
    setStatusMsg('')
    setErrorMsg('')
    try {
      const result = await deleteDocuments(RAG_ID, [fileName])
      if (result.success) {
        setStatusMsg(`"${fileName}" deleted.`)
        setDocuments(prev => prev.filter(d => d.fileName !== fileName))
      } else {
        setErrorMsg(result.error || 'Delete failed.')
      }
    } catch {
      setErrorMsg('Network error during delete.')
    }
    setDeleting(null)
  }

  const getFileIcon = (type: string) => {
    if (type === 'pdf') return <FileText className="h-5 w-5 text-red-500" />
    return <File className="h-5 w-5 text-blue-500" />
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Knowledge Base</h2>
        <p className="text-sm text-muted-foreground mt-1">Upload and manage company documents for the AI chat agent.</p>
      </div>

      {/* Upload area */}
      <Card className="border border-dashed border-border bg-card/75 backdrop-blur-lg">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">Upload a document</p>
              <p className="text-xs text-muted-foreground mt-1">Supported: PDF, DOCX, TXT</p>
            </div>
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" onChange={handleUpload} className="hidden" />
            <Button onClick={() => fileInputRef.current?.click()} disabled={uploading} variant="outline" className="gap-2">
              {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</> : <><Upload className="h-4 w-4" /> Choose File</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {statusMsg && <p className="text-sm text-green-600 flex items-center gap-1">{statusMsg}</p>}
      {errorMsg && <p className="text-sm text-destructive flex items-center gap-1"><AlertCircle className="h-4 w-4" /> {errorMsg}</p>}

      {/* Document list */}
      <Card className="border border-border bg-card/75 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-base">Documents ({documents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : documents.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No documents uploaded yet.</p>
          ) : (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-2">
                {documents.map((doc, i) => (
                  <div key={doc.id || i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {getFileIcon(doc.fileType)}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{doc.fileName}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className="text-xs">{doc.fileType?.toUpperCase()}</Badge>
                          {doc.status && (
                            <Badge variant={doc.status === 'active' ? 'default' : 'secondary'} className="text-xs">{doc.status}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(doc.fileName)}
                      disabled={deleting === doc.fileName}
                      className="text-muted-foreground hover:text-destructive flex-shrink-0"
                    >
                      {deleting === doc.fileName ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
