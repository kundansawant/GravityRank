import os
import logging
import smtplib
import httpx
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from typing import Optional, List, Dict, Any

logger = logging.getLogger(__name__)

# Environment Configuration
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
SENDGRID_API_KEY = os.environ.get("SENDGRID_API_KEY", "")
SMTP_HOST = os.environ.get("SMTP_HOST", "")
SMTP_PORT = int(os.environ.get("SMTP_PORT", "587"))
SMTP_USER = os.environ.get("SMTP_USER", "")
SMTP_PASS = os.environ.get("SMTP_PASSWORD", "")
EMAIL_FROM = os.environ.get("EMAIL_FROM", "GravityRank <onboarding@resend.dev>")

# ==============================================================================
# HTML EMAIL TEMPLATES (Clean, Natural Text Startup Layout with Logo)
# ==============================================================================

def get_base_email_wrapper(title: str, content_html: str) -> str:
    """Clean, natural startup email wrapper with GravityRank logo."""
    return f"""<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937; -webkit-font-smoothing: antialiased; line-height: 1.6;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; padding: 30px 15px;">
    <tr>
      <td align="center" valign="top">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; text-align: left;">
          
          <!-- Brand Logo Header -->
          <tr>
            <td style="padding-bottom: 24px; border-bottom: 1px solid #f3f4f6;">
              <table border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td valign="middle" style="padding-right: 10px;">
                    <table border="0" cellspacing="0" cellpadding="0">
                      <tr>
                        <td align="center" valign="middle" style="width: 32px; height: 32px; background-color: #15a350; border-radius: 8px;">
                          <span style="color: #ffffff; font-weight: 900; font-size: 18px; line-height: 32px; display: block;">G</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle">
                    <span style="font-size: 20px; font-weight: 800; color: #111827; letter-spacing: -0.4px;">
                      Gravity<span style="color: #15a350;">Rank</span>
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Email Body (Clean Text) -->
          <tr>
            <td style="padding-top: 24px; font-size: 15px; color: #374151; line-height: 1.65;">
              {content_html}
            </td>
          </tr>

          <!-- Simple Startup Footer -->
          <tr>
            <td style="padding-top: 36px; border-top: 1px solid #f3f4f6; font-size: 12px; color: #9ca3af; line-height: 1.5;">
              <p style="margin: 0 0 6px 0;">
                <strong>GravityRank</strong> — AI Search & Generative Engine Optimization Engine
              </p>
              <p style="margin: 0 0 10px 0;">
                <a href="https://gravityrank.pages.dev" style="color: #15a350; text-decoration: none;">gravityrank.pages.dev</a> • 
                <a href="https://gravityrank.pages.dev/dashboard" style="color: #6b7280; text-decoration: none;">Dashboard</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #d1d5db;">
                You received this diagnostic email because an audit was initiated on GravityRank.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""

def get_audit_report_email_html(
    recipient_name: str,
    website_url: str,
    score: int = 88,
    pagespeed_score: int = 94,
    citability_score: int = 86,
    top_fixes: Optional[List[str]] = None,
    report_url: str = "https://gravityrank.pages.dev/dashboard"
) -> str:
    """Natural, clean text email report."""
    name = recipient_name or "there"
    fixes = top_fixes or [
        "Robots.txt: Explicitly allow ClaudeBot, GPTBot, and PerplexityBot for AI crawler indexing.",
        "Schema Data: Add JSON-LD structured data (Organization & SoftwareApplication) for AI citations.",
        "Page Speed: Add caching headers for static assets to improve sub-second LCP."
    ]

    fixes_list = "\n".join([
        f"""<li style="margin-bottom: 8px; color: #374151;">{fix}</li>""" for fix in fixes
    ])

    content = f"""
    <p style="margin: 0 0 16px 0; font-size: 16px; color: #111827;">
      Hi {name},
    </p>

    <p style="margin: 0 0 18px 0;">
      Your SEO and AI visibility audit for <strong>{website_url}</strong> is ready.
    </p>

    <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 18px 20px; margin: 20px 0 24px 0;">
      <div style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; margin-bottom: 12px;">
        Audit Summary
      </div>
      <table width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td style="padding: 4px 0; font-size: 14px; color: #4b5563;">Overall Visibility Score:</td>
          <td align="right" style="padding: 4px 0; font-size: 15px; font-weight: 700; color: #15a350;">{score} / 100</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; font-size: 14px; color: #4b5563;">Google PageSpeed (Core Web Vitals):</td>
          <td align="right" style="padding: 4px 0; font-size: 15px; font-weight: 700; color: #111827;">{pagespeed_score} / 100</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; font-size: 14px; color: #4b5563;">AI Citability (GEO Index):</td>
          <td align="right" style="padding: 4px 0; font-size: 15px; font-weight: 700; color: #111827;">{citability_score} / 100</td>
        </tr>
      </table>
    </div>

    <p style="margin: 0 0 10px 0; font-weight: 600; color: #111827;">
      Top recommendations to improve your rankings:
    </p>
    <ol style="margin: 0 0 24px 0; padding-left: 20px;">
      {fixes_list}
    </ol>

    <p style="margin: 0 0 24px 0;">
      You can explore the full interactive breakdown, compare against competitors, and copy instant 1-click code fixes directly in your dashboard:
    </p>

    <div style="margin: 24px 0;">
      <a href="{report_url}" style="display: inline-block; background-color: #15a350; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 6px; text-decoration: none;">
        View Full Report in Dashboard →
      </a>
    </div>

    <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px;">
      Best regards,<br>
      <strong style="color: #111827;">The GravityRank Team</strong><br>
      <a href="https://gravityrank.pages.dev" style="color: #15a350; text-decoration: none;">https://gravityrank.pages.dev</a>
    </p>
    """
    return get_base_email_wrapper("Your GravityRank Audit Report", content)


def get_welcome_email_html(recipient_name: str, login_url: str = "https://gravityrank.pages.dev/sign-in") -> str:
    """Natural text welcome email."""
    name = recipient_name or "there"
    content = f"""
    <p style="margin: 0 0 16px 0; font-size: 16px; color: #111827;">
      Hi {name},
    </p>

    <p style="margin: 0 0 16px 0;">
      Welcome to GravityRank. Your account is ready to start optimizing your web properties for Google Search and AI engines (ChatGPT, Claude, and Perplexity).
    </p>

    <p style="margin: 0 0 10px 0; font-weight: 600; color: #111827;">
      Quick Start:
    </p>
    <ul style="margin: 0 0 24px 0; padding-left: 20px; color: #374151;">
      <li style="margin-bottom: 6px;">Enter your domain to run a live crawl and visibility audit.</li>
      <li style="margin-bottom: 6px;">Check your robots.txt and schema tags for AI crawler access.</li>
      <li style="margin-bottom: 6px;">Use 1-click code fixes to resolve critical ranking gaps.</li>
    </ul>

    <div style="margin: 24px 0;">
      <a href="{login_url}" style="display: inline-block; background-color: #15a350; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 6px; text-decoration: none;">
        Open Your Dashboard →
      </a>
    </div>

    <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px;">
      Best regards,<br>
      <strong style="color: #111827;">The GravityRank Team</strong><br>
      <a href="https://gravityrank.pages.dev" style="color: #15a350; text-decoration: none;">https://gravityrank.pages.dev</a>
    </p>
    """
    return get_base_email_wrapper("Welcome to GravityRank", content)


def get_subscription_confirmed_email_html(
    recipient_name: str,
    plan_name: str = "Pro Plan",
    amount: str = "$18/month",
    dashboard_url: str = "https://gravityrank.pages.dev/dashboard"
) -> str:
    """Natural text subscription confirmation email."""
    name = recipient_name or "there"
    content = f"""
    <p style="margin: 0 0 16px 0; font-size: 16px; color: #111827;">
      Hi {name},
    </p>

    <p style="margin: 0 0 16px 0;">
      Thank you for subscribing to GravityRank. Your account has been upgraded to the <strong>{plan_name}</strong> ({amount}).
    </p>

    <p style="margin: 0 0 16px 0;">
      All features are now unlocked on your account, including unlimited unblurred action plans, competitor comparisons, and automated AI code fixes.
    </p>

    <div style="margin: 24px 0;">
      <a href="{dashboard_url}" style="display: inline-block; background-color: #15a350; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 6px; text-decoration: none;">
        Access Pro Console →
      </a>
    </div>

    <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px;">
      Best regards,<br>
      <strong style="color: #111827;">The GravityRank Team</strong><br>
      <a href="https://gravityrank.pages.dev" style="color: #15a350; text-decoration: none;">https://gravityrank.pages.dev</a>
    </p>
    """
    return get_base_email_wrapper("GravityRank Upgrade Confirmation", content)


# ==============================================================================
# EMAIL DISPATCHER ENGINE
# ==============================================================================

async def send_email(
    to_email: str,
    subject: str,
    html_content: str,
    text_content: Optional[str] = None,
    attachment_pdf_bytes: Optional[bytes] = None,
    attachment_filename: str = "GravityRank_Audit_Report.pdf"
) -> bool:
    """
    Send an email via Resend, SendGrid, or standard SMTP.
    Falls back gracefully to logger in local development.
    """
    if not to_email:
        return False

    # 1. Option A: Standard SMTP (Gmail, Custom Server)
    if SMTP_HOST and SMTP_USER and SMTP_PASS:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = EMAIL_FROM
            msg["To"] = to_email

            if text_content:
                msg.attach(MIMEText(text_content, "plain"))
            msg.attach(MIMEText(html_content, "html"))

            if attachment_pdf_bytes:
                part = MIMEApplication(attachment_pdf_bytes, Name=attachment_filename)
                part['Content-Disposition'] = f'attachment; filename="{attachment_filename}"'
                msg.attach(part)

            import asyncio
            def _dispatch_smtp():
                with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=12) as server:
                    server.starttls()
                    server.login(SMTP_USER, SMTP_PASS)
                    server.sendmail(EMAIL_FROM, [to_email], msg.as_string())

            await asyncio.to_thread(_dispatch_smtp)
            logger.info(f"Email successfully sent via SMTP ({SMTP_USER}) to {to_email}")
            return True
        except Exception as e:
            logger.error(f"Failed to send email via SMTP: {e}")

    # 2. Option B: Resend API (Fallback SaaS Email Provider)
    if RESEND_API_KEY:
        try:
            url = "https://api.resend.com/emails"
            headers = {
                "Authorization": f"Bearer {RESEND_API_KEY}",
                "Content-Type": "application/json"
            }
            body: Dict[str, Any] = {
                "from": EMAIL_FROM,
                "to": [to_email],
                "subject": subject,
                "html": html_content
            }
            if text_content:
                body["text"] = text_content

            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(url, headers=headers, json=body)
                if resp.status_code in [200, 201]:
                    logger.info(f"Email successfully sent via Resend to {to_email}")
                    return True
                else:
                    logger.warning(f"Resend returned status {resp.status_code}: {resp.text}")
        except Exception as e:
            logger.error(f"Failed to send email via Resend: {e}")

    # 3. Option C: SendGrid API
    if SENDGRID_API_KEY:
        try:
            url = "https://api.sendgrid.com/v3/mail/send"
            headers = {
                "Authorization": f"Bearer {SENDGRID_API_KEY}",
                "Content-Type": "application/json"
            }
            body = {
                "personalizations": [{"to": [{"email": to_email}]}],
                "from": {"email": "reports@gravityrank.com", "name": "GravityRank"},
                "subject": subject,
                "content": [{"type": "text/html", "value": html_content}]
            }
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(url, headers=headers, json=body)
                if resp.status_code in [200, 202]:
                    logger.info(f"Email successfully sent via SendGrid to {to_email}")
                    return True
        except Exception as e:
            logger.error(f"Failed to send email via SendGrid: {e}")

    # 4. Fallback (Development Mode): Log email contents cleanly
    logger.info(f"[DEV EMAIL PREVIEW] To: {to_email} | Subject: '{subject}' | HTML Size: {len(html_content)} bytes")
    return True
