interface GmailMessage {
  id: string
  threadId: string
  snippet: string
  payload: {
    headers: Array<{ name: string; value: string }>
    body?: { data?: string }
    parts?: Array<{
      mimeType: string
      body?: { data?: string }
      parts?: any[]
    }>
  }
  internalDate: string
}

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

export class GmailService {
  private accessToken: string

  constructor(accessToken: string) {
    this.accessToken = accessToken
  }

  async getMessages(maxResults = 50): Promise<GmailMessage[]> {
    const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch messages")
    }

    const data = await response.json()
    const messages: GmailMessage[] = []

    // Fetch full message details
    for (const message of data.messages || []) {
      const messageResponse = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      })

      if (messageResponse.ok) {
        const fullMessage = await messageResponse.json()
        messages.push(fullMessage)
      }
    }

    return messages
  }

  processEmails(messages: GmailMessage[]): ProcessedEmail[] {
    return messages.map((message) => {
      const headers = message.payload.headers
      const subject = headers.find((h) => h.name === "Subject")?.value || "No Subject"
      const sender = headers.find((h) => h.name === "From")?.value || "Unknown Sender"
      const body = this.extractBody(message.payload)

      const extractedInfo = this.extractInformation(subject, body, message.snippet)
      const category = this.categorizeEmail(subject, body, sender)
      const urgency = this.determineUrgency(subject, body, extractedInfo)

      return {
        id: message.id,
        subject,
        sender,
        snippet: message.snippet,
        body,
        timestamp: new Date(Number.parseInt(message.internalDate)),
        category,
        urgency,
        extractedInfo,
      }
    })
  }

  private extractBody(payload: any): string {
    if (payload.body?.data) {
      return Buffer.from(payload.body.data, "base64").toString("utf-8")
    }

    if (payload.parts) {
      for (const part of payload.parts) {
        if (part.mimeType === "text/plain" && part.body?.data) {
          return Buffer.from(part.body.data, "base64").toString("utf-8")
        }
      }
    }

    return ""
  }

  private extractInformation(subject: string, body: string, snippet: string): ProcessedEmail["extractedInfo"] {
    const text = `${subject} ${body} ${snippet}`.toLowerCase()

    // Extract prices
    const priceRegex = /\$[\d,]+\.?\d*|cad\s*\$?[\d,]+\.?\d*|usd\s*\$?[\d,]+\.?\d*/gi
    const prices = text.match(priceRegex) || []

    // Check for account notifications
    const accountKeywords = ["alert", "password", "statement", "suspicious", "security", "login", "account"]
    const accountNotifications = accountKeywords.some((keyword) => text.includes(keyword))

    // Generate summary (first sentence or snippet)
    const summary = snippet.length > 100 ? snippet.substring(0, 100) + "..." : snippet

    return {
      prices: [...new Set(prices)], // Remove duplicates
      accountNotifications,
      summary,
    }
  }

  private categorizeEmail(subject: string, body: string, sender: string): ProcessedEmail["category"] {
    const text = `${subject} ${body}`.toLowerCase()

    // Urgent keywords
    const urgentKeywords = [
      "urgent",
      "immediate",
      "asap",
      "emergency",
      "critical",
      "alert",
      "warning",
      "suspended",
      "expired",
    ]
    if (urgentKeywords.some((keyword) => text.includes(keyword))) {
      return "urgent"
    }

    // Important keywords
    const importantKeywords = ["invoice", "statement", "payment", "order", "confirmation", "receipt", "bill"]
    if (importantKeywords.some((keyword) => text.includes(keyword))) {
      return "important"
    }

    return "general"
  }

  private determineUrgency(
    subject: string,
    body: string,
    extractedInfo: ProcessedEmail["extractedInfo"],
  ): ProcessedEmail["urgency"] {
    const text = `${subject} ${body}`.toLowerCase()

    if (extractedInfo.accountNotifications) {
      return "high"
    }

    const highUrgencyKeywords = ["urgent", "immediate", "asap", "critical", "emergency"]
    if (highUrgencyKeywords.some((keyword) => text.includes(keyword))) {
      return "high"
    }

    const mediumUrgencyKeywords = ["important", "reminder", "due", "expires"]
    if (mediumUrgencyKeywords.some((keyword) => text.includes(keyword))) {
      return "medium"
    }

    return "low"
  }
}
