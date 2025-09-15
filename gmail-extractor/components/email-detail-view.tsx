"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  DollarSign,
  Shield,
  Calendar,
  User,
  Mail,
  Copy,
  ExternalLink,
} from "lucide-react"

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

interface EmailDetailViewProps {
  email: ProcessedEmail
  onBack: () => void
}

export function EmailDetailView({ email, onBack }: EmailDetailViewProps) {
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "urgent":
        return <AlertTriangle className="h-4 w-4" />
      case "important":
        return <Clock className="h-4 w-4" />
      case "general":
        return <Mail className="h-4 w-4" />
      default:
        return <Mail className="h-4 w-4" />
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const formatEmailBody = (body: string) => {
    if (!body) return email.snippet

    // Basic formatting for email body
    return body.replace(/\n\n/g, "\n\n").replace(/\r\n/g, "\n").substring(0, 2000) + (body.length > 2000 ? "..." : "")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${getUrgencyColor(email.urgency)}`} />
              <Badge variant={getUrgencyBadgeVariant(email.urgency)} className="text-xs">
                {email.urgency.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {getCategoryIcon(email.category)}
                <span className="ml-1 capitalize">{email.category}</span>
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Email Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Email Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-heading font-bold mb-2">{email.subject}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{email.sender}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(email.sender)}
                          className="h-6 w-6 p-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{email.timestamp.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Email Body */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-heading font-bold">Email Content</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96 w-full rounded-md border p-4">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">{formatEmailBody(email.body)}</div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-heading font-bold">AI Summary</CardTitle>
                <CardDescription>Automatically generated summary of the email content</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{email.extractedInfo.summary}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Extracted Information */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-heading font-bold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in Gmail
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Email ID
                </Button>
              </CardContent>
            </Card>

            {/* Extracted Prices */}
            {email.extractedInfo.prices.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-heading font-bold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Extracted Prices
                  </CardTitle>
                  <CardDescription>Monetary amounts found in this email</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {email.extractedInfo.prices.map((price, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-sm font-mono">
                          {price}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(price)}
                          className="h-6 w-6 p-0"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Account Notifications */}
            {email.extractedInfo.accountNotifications && (
              <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                <CardHeader>
                  <CardTitle className="text-lg font-heading font-bold flex items-center gap-2 text-orange-800 dark:text-orange-200">
                    <Shield className="h-5 w-5" />
                    Account Alert
                  </CardTitle>
                  <CardDescription className="text-orange-700 dark:text-orange-300">
                    This email contains account-related notifications
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Badge
                      variant="outline"
                      className="border-orange-300 text-orange-800 dark:border-orange-700 dark:text-orange-200"
                    >
                      Security Alert
                    </Badge>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      This email may contain important security or account information. Please review carefully.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Email Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-heading font-bold">Email Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <div className="flex items-center gap-2 mt-1">
                    {getCategoryIcon(email.category)}
                    <span className="text-sm capitalize">{email.category}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Urgency Level</label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className={`w-3 h-3 rounded-full ${getUrgencyColor(email.urgency)}`} />
                    <span className="text-sm capitalize">{email.urgency}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email ID</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">{email.id.substring(0, 16)}...</code>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(email.id)} className="h-6 w-6 p-0">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
