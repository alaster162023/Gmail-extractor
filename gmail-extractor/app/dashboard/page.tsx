"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Mail, Search, AlertTriangle, Clock, DollarSign, Shield, RefreshCw, LogOut } from "lucide-react"
import { EmailDetailView } from "@/components/email-detail-view"

interface ProcessedEmail {
  id: string
  subject: string
  sender: string
  snippet: string
  body: string
  timestamp: Date
  category: "urgent" | "important" | "general"
  urgency: "high" | "medium" | "low"
  extractedInfo: {
    prices: string[]
    accountNotifications: boolean
    summary: string
  }
}

export default function DashboardPage() {
  const [emails, setEmails] = useState<ProcessedEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEmail, setSelectedEmail] = useState<ProcessedEmail | null>(null)

  useEffect(() => {
    fetchEmails()
  }, [])

  const fetchEmails = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/emails")
      if (response.ok) {
        const data = await response.json()
        setEmails(
          data.emails.map((email: any) => ({
            ...email,
            timestamp: new Date(email.timestamp),
          })),
        )
      }
    } catch (error) {
      console.error("Failed to fetch emails:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEmails = emails.filter(
    (email) =>
      email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.sender.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getEmailsByCategory = (category: string) => {
    return filteredEmails.filter((email) => email.category === category)
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "bg-red-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getUrgencyBadgeVariant = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const handleSignOut = () => {
    // Clear cookies and redirect to home
    document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
    document.cookie = "refresh_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
    document.cookie = "user_info=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
    window.location.href = "/"
  }

  if (selectedEmail) {
    return <EmailDetailView email={selectedEmail} onBack={() => setSelectedEmail(null)} />
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-heading font-black text-foreground">Gmail Smart Extractor</h1>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={fetchEmails} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search emails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Emails</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emails.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Urgent</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{getEmailsByCategory("urgent").length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Important</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{getEmailsByCategory("important").length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">With Prices</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {emails.filter((email) => email.extractedInfo.prices.length > 0).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Email Categories */}
        <Tabs defaultValue="urgent" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="urgent" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Urgent ({getEmailsByCategory("urgent").length})
            </TabsTrigger>
            <TabsTrigger value="important" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Important ({getEmailsByCategory("important").length})
            </TabsTrigger>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              General ({getEmailsByCategory("general").length})
            </TabsTrigger>
          </TabsList>

          {["urgent", "important", "general"].map((category) => (
            <TabsContent key={category} value={category} className="mt-6">
              <div className="space-y-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Loading emails...</span>
                  </div>
                ) : getEmailsByCategory(category).length === 0 ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No {category} emails found</p>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  getEmailsByCategory(category).map((email) => (
                    <Card
                      key={email.id}
                      className="hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => setSelectedEmail(email)}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={`w-3 h-3 rounded-full ${getUrgencyColor(email.urgency)}`} />
                              <Badge variant={getUrgencyBadgeVariant(email.urgency)} className="text-xs">
                                {email.urgency.toUpperCase()}
                              </Badge>
                              {email.extractedInfo.accountNotifications && (
                                <Badge variant="outline" className="text-xs">
                                  <Shield className="h-3 w-3 mr-1" />
                                  Account Alert
                                </Badge>
                              )}
                            </div>
                            <CardTitle className="text-lg font-heading font-bold line-clamp-1">
                              {email.subject}
                            </CardTitle>
                            <CardDescription className="text-sm text-muted-foreground">
                              From: {email.sender}
                            </CardDescription>
                          </div>
                          <div className="text-xs text-muted-foreground">{email.timestamp.toLocaleDateString()}</div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{email.extractedInfo.summary}</p>

                        {email.extractedInfo.prices.length > 0 && (
                          <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="h-4 w-4 text-green-600" />
                            <div className="flex gap-1 flex-wrap">
                              {email.extractedInfo.prices.slice(0, 3).map((price, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {price}
                                </Badge>
                              ))}
                              {email.extractedInfo.prices.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{email.extractedInfo.prices.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}
