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
# HTML EMAIL TEMPLATES (Ultra-Aesthetic High-Converting SaaS Templates)
# ==============================================================================

def get_base_email_wrapper(title: str, content_html: str) -> str:
    """Standard responsive email wrapper with GravityRank branding (Gmail-compatible)."""
    return f"""<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0b0f17; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
  <!-- Outer Background Table -->
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0b0f17; min-height: 100vh; padding: 40px 15px;">
    <tr>
      <td align="center" valign="top">
        <!-- Main Card Container -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #111827; border: 1px solid #1f2937; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);">
          
          <!-- Top Accent Glow Bar -->
          <tr>
            <td height="4" style="background: linear-gradient(90deg, #10b981 0%, #059669 50%, #34d399 100%);"></td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="padding: 28px 36px; border-bottom: 1px solid #1f2937; background-color: #111827;">
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left">
                    <span style="font-size: 22px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px; text-decoration: none;">
                      Gravity<span style="color: #10b981;">Rank</span>
                    </span>
                    <span style="display: inline-block; margin-left: 8px; width: 6px; height: 6px; background-color: #10b981; border-radius: 50%;"></span>
                  </td>
                  <td align="right">
                    <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #10b981; background-color: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.3); padding: 5px 12px; border-radius: 9999px;">
                      GEO & AI Intelligence
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Area -->
          <tr>
            <td style="padding: 36px; background-color: #111827;">
              {content_html}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 28px 36px; background-color: #0b0f17; border-top: 1px solid #1f2937; text-align: center;">
              <p style="margin: 0 0 10px 0; font-size: 13px; font-weight: 600; color: #9ca3af;">
                GravityRank — Generative Engine Optimization & Autonomous SEO
              </p>
              <p style="margin: 0 0 14px 0; font-size: 12px; color: #6b7280; line-height: 1.5;">
                Engineered for founders & developers targeting Google Search, ChatGPT, Claude, and Perplexity.
              </p>
              <div style="font-size: 11px; color: #4b5563;">
                <a href="https://gravityrank.pages.dev" style="color: #10b981; text-decoration: none; margin: 0 8px;">gravityrank.pages.dev</a> •
                <a href="https://gravityrank.pages.dev/dashboard" style="color: #9ca3af; text-decoration: none; margin: 0 8px;">Dashboard</a> •
                <a href="https://gravityrank.pages.dev" style="color: #9ca3af; text-decoration: none; margin: 0 8px;">Documentation</a>
              </div>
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
    """Template for sending Audit Report & Lead Magnet scan results."""
    fixes = top_fixes or [
        "Explicitly allow ClaudeBot, GPTBot, and PerplexityBot in robots.txt for AI knowledge-graph indexing.",
        "Implement JSON-LD Schema (Organization, WebSite, Article) to unlock direct generative citations.",
        "Optimize Core Web Vitals (LCP: 0.8s, CLS: 0.01) to maximize search ranking signals."
    ]

    fixes_rows = ""
    for idx, fix in enumerate(fixes, 1):
        fixes_rows += f"""
        <tr>
          <td valign="top" style="padding: 10px 0; border-bottom: 1px solid #1f2937;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td width="28" valign="top">
                  <div style="background-color: rgba(16, 185, 129, 0.15); color: #10b981; font-weight: 700; font-size: 11px; width: 20px; height: 20px; line-height: 20px; text-align: center; border-radius: 6px; border: 1px solid rgba(16, 185, 129, 0.3);">
                    0{idx}
                  </div>
                </td>
                <td valign="middle" style="font-size: 13px; color: #d1d5db; line-height: 1.5; padding-left: 10px;">
                  {fix}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        """

    score_color = "#10b981" if score >= 80 else ("#f59e0b" if score >= 60 else "#ef4444")
    score_status = "OPTIMAL VISIBILITY" if score >= 80 else ("NEEDS OPTIMIZATION" if score >= 60 else "CRITICAL GAP")

    content = f"""
    <!-- Hero Title -->
    <div style="text-align: center; margin-bottom: 28px;">
      <div style="display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #10b981; margin-bottom: 8px;">
        ✦ Live Diagnostic Complete
      </div>
      <h1 style="font-size: 26px; font-weight: 800; color: #ffffff; margin: 0 0 10px 0; letter-spacing: -0.5px;">
        SEO & AI Citability Audit
      </h1>
      <p style="font-size: 14px; color: #9ca3af; margin: 0;">
        Target: <span style="background-color: #1f2937; color: #6ee7b7; padding: 4px 10px; border-radius: 6px; font-family: monospace; font-size: 13px;">{website_url}</span>
      </p>
    </div>

    <!-- Executive Score Showcase Box -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%); border: 1px solid #334155; border-radius: 14px; margin-bottom: 28px; overflow: hidden;">
      <tr>
        <td style="padding: 24px; text-align: center;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 1px; margin-bottom: 6px;">
            Composite AI & Search Index
          </div>
          <div style="font-size: 52px; font-weight: 900; color: {score_color}; line-height: 1; letter-spacing: -1px; margin: 4px 0 8px 0;">
            {score}<span style="font-size: 22px; font-weight: 500; color: #64748b;">/100</span>
          </div>
          <div style="display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 0.5px; color: {score_color}; background-color: rgba(16, 185, 129, 0.1); border: 1px solid {score_color}44; padding: 3px 10px; border-radius: 9999px;">
            {score_status}
          </div>

          <!-- Secondary Metrics Breakdown -->
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 20px; border-top: 1px solid #334155; padding-top: 18px;">
            <tr>
              <td align="center" width="50%" style="border-right: 1px solid #334155; padding: 0 10px;">
                <div style="font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase;">Google Core Web Vitals</div>
                <div style="font-size: 20px; font-weight: 800; color: #f8fafc; margin-top: 4px;">{pagespeed_score}<span style="font-size: 13px; color: #64748b;">/100</span></div>
              </td>
              <td align="center" width="50%" style="padding: 0 10px;">
                <div style="font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase;">AI Citability (GEO)</div>
                <div style="font-size: 20px; font-weight: 800; color: #10b981; margin-top: 4px;">{citability_score}<span style="font-size: 13px; color: #64748b;">/100</span></div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Priority Fixes Checklist Card -->
    <div style="margin-bottom: 28px;">
      <div style="font-size: 13px; font-weight: 700; color: #f3f4f6; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">
        High-Priority Recommendations:
      </div>
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #161f30; border: 1px solid #233149; border-radius: 12px; padding: 14px 18px;">
        {fixes_rows}
      </table>
    </div>

    <!-- CTA Button -->
    <div style="text-align: center; margin-top: 32px; margin-bottom: 12px;">
      <a href="{report_url}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 34px; border-radius: 10px; text-decoration: none; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.35);">
        Open Interactive Audit Dashboard →
      </a>
      <div style="font-size: 12px; color: #6b7280; margin-top: 12px;">
        Full breakdown, competitor head-to-head comparison, and 1-click AI code patches available.
      </div>
    </div>
    """
    return get_base_email_wrapper("Your GravityRank Audit Report", content)


def get_welcome_email_html(recipient_name: str, login_url: str = "https://gravityrank.pages.dev/sign-in") -> str:
    """Template for welcoming new users after registration."""
    name = recipient_name or "there"
    content = f"""
    <div style="text-align: center; margin-bottom: 28px;">
      <div style="font-size: 36px; margin-bottom: 8px;">🚀</div>
      <h1 style="font-size: 26px; font-weight: 800; color: #ffffff; margin: 0 0 10px 0;">
        Welcome to GravityRank, {name}!
      </h1>
      <p style="font-size: 14px; color: #9ca3af; line-height: 1.6; margin: 0;">
        You now have access to developer-first Generative Engine Optimization (GEO) & Search Intelligence.
      </p>
    </div>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #161f30; border: 1px solid #233149; border-radius: 12px; padding: 20px; margin-bottom: 28px;">
      <tr>
        <td>
          <div style="font-size: 13px; font-weight: 700; color: #10b981; text-transform: uppercase; margin-bottom: 12px;">
            Quick Start Workflow:
          </div>
          <div style="font-size: 13px; color: #d1d5db; line-height: 1.8;">
            <strong style="color: #ffffff;">1. Run Your First Scan:</strong> Enter your domain in the dashboard to scan rankings.<br>
            <strong style="color: #ffffff;">2. Verify AI Crawler Access:</strong> Check GPTBot, ClaudeBot, and PerplexityBot status.<br>
            <strong style="color: #ffffff;">3. Apply 1-Click Fixes:</strong> Copy instant Schema & meta tags generated by the AI engine.
          </div>
        </td>
      </tr>
    </table>

    <div style="text-align: center; margin-top: 28px;">
      <a href="{login_url}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 34px; border-radius: 10px; text-decoration: none; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.35);">
        Open Your Dashboard →
      </a>
    </div>
    """
    return get_base_email_wrapper("Welcome to GravityRank", content)


def get_subscription_confirmed_email_html(
    recipient_name: str,
    plan_name: str = "Pro Plan",
    amount: str = "$18/month",
    dashboard_url: str = "https://gravityrank.pages.dev/dashboard"
) -> str:
    """Template for subscription payment confirmation."""
    content = f"""
    <div style="text-align: center; margin-bottom: 28px;">
      <div style="font-size: 36px; margin-bottom: 8px;">🎉</div>
      <h1 style="font-size: 26px; font-weight: 800; color: #ffffff; margin: 0 0 10px 0;">
        Subscription Upgraded!
      </h1>
      <p style="font-size: 14px; color: #9ca3af; margin: 0;">
        Your GravityRank account is now active on the <strong style="color: #10b981;">{plan_name}</strong>.
      </p>
    </div>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #161f30; border: 1px solid #233149; border-radius: 12px; padding: 18px 24px; margin-bottom: 24px;">
      <tr>
        <td style="font-size: 13px; color: #9ca3af; padding: 8px 0; border-bottom: 1px solid #1f2937;">Plan:</td>
        <td align="right" style="font-size: 13px; font-weight: 700; color: #ffffff; padding: 8px 0; border-bottom: 1px solid #1f2937;">{plan_name}</td>
      </tr>
      <tr>
        <td style="font-size: 13px; color: #9ca3af; padding: 8px 0; border-bottom: 1px solid #1f2937;">Amount:</td>
        <td align="right" style="font-size: 13px; font-weight: 700; color: #10b981; padding: 8px 0; border-bottom: 1px solid #1f2937;">{amount}</td>
      </tr>
      <tr>
        <td style="font-size: 13px; color: #9ca3af; padding: 8px 0;">Status:</td>
        <td align="right" style="font-size: 13px; font-weight: 700; color: #10b981; padding: 8px 0;">Active</td>
      </tr>
    </table>

    <div style="font-size: 13px; color: #d1d5db; line-height: 1.6; margin-bottom: 28px; text-align: center;">
      All features unlocked: Full Unblurred Action Plan, Competitor Duels, and Automated AI Fix Generation.
    </div>

    <div style="text-align: center;">
      <a href="{dashboard_url}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; font-weight: 700; font-size: 15px; padding: 14px 34px; border-radius: 10px; text-decoration: none; box-shadow: 0 10px 25px rgba(16, 185, 129, 0.35);">
        Access Pro Console →
      </a>
    </div>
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

    # 1. Option A: Resend API (Recommended SaaS Email Provider)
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

    # 2. Option B: SendGrid API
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

    # 3. Option C: Standard SMTP (Gmail, Amazon SES, Custom Server)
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

            server = smtplib.SMTP(SMTP_HOST, SMTP_PORT)
            server.starttls()
            server.login(SMTP_USER, SMTP_PASS)
            server.sendmail(EMAIL_FROM, [to_email], msg.as_string())
            server.quit()
            logger.info(f"Email successfully sent via SMTP to {to_email}")
            return True
        except Exception as e:
            logger.error(f"Failed to send email via SMTP: {e}")

    # 4. Fallback (Development Mode): Log email contents cleanly
    logger.info(f"[DEV EMAIL PREVIEW] To: {to_email} | Subject: '{subject}' | HTML Size: {len(html_content)} bytes")
    return True
