import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { GmailService } from "@/lib/gmail"

export async function GET() {
  try {
    const cookieStore = await cookies()
    const accessToken = cookieStore.get("access_token")?.value

    if (!accessToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const gmailService = new GmailService(accessToken)
    const messages = await gmailService.getMessages(20)
    const processedEmails = gmailService.processEmails(messages)

    return NextResponse.json({ emails: processedEmails })
  } catch (error) {
    console.error("Error fetching emails:", error)
    return NextResponse.json({ error: "Failed to fetch emails" }, { status: 500 })
  }
}
