import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(4000),
});

export async function POST(req: NextRequest) {
  // The public portfolio uses social links only. Do not accept visitor data.
  if (process.env.NODE_ENV !== "development" || !process.env.RESEND_API_KEY || !process.env.CONTACT_TO_EMAIL) {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please check your form fields and try again.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL ?? "portfolio@resend.dev";

    // Optional live email delivery when environment variables are configured
    if (resendKey && toEmail) {
      const { name, email, subject, message } = parsed.data;
      const sendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
      });

      if (!sendRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            message: "Email service rejected the request. Please try again later.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "live",
        message: "Message sent successfully.",
      });
    }

    // Honest demonstration mode when no email provider secrets are set
    return NextResponse.json({
      ok: true,
      mode: "demo",
      message:
        "Message validated successfully on the server (demonstration mode). Configure RESEND_API_KEY and CONTACT_TO_EMAIL to enable live email delivery.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
