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
EMAIL_FROM = os.environ.get("EMAIL_FROM", "GravityRank <reports@gravityrank.com>")

# ==============================================================================
# HTML EMAIL TEMPLATES (High-Fidelity Responsive SaaS Templates)
# ==============================================================================

def get_base_email_wrapper(title: str, content_html: str) -> str:
    """Standard responsive email wrapper with GravityRank branding."""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <style>
    body {{
      margin: 0;
      padding: 0;
      background-color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #334155;
      -webkit-font-smoothing: antialiased;
    }}
    .container {{
      max-width: 600px;
      margin: 30px auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
    }}
    .header {{
      background: #ffffff;
      padding: 28px 36px;
      border-bottom: 1px solid #f1f5f9;
      display: flex;
      align-items: center;
    }}
    .content {{
      padding: 36px;
    }}
    .footer {{
      background: #f8fafc;
      padding: 24px 36px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      font-size: 12px;
      color: #94a3b8;
    }}
    .btn {{
      display: inline-block;
      background-color: #15a350;
      color: #ffffff !important;
      font-weight: 600;
      font-size: 14px;
      padding: 13px 28px;
      border-radius: 9999px;
      text-decoration: none;
      box-shadow: 0 4px 12px rgba(21, 163, 80, 0.25);
    }}
    .badge {{
      display: inline-block;
      padding: 4px 12px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
    }}
    .card {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 12px;
    }}
  </style>
</head>
<body>
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 20px 0;">
    <tr>
      <td align="center">
        <div class="container">
          <!-- Header -->
          <div class="header">
            <table width="100%" border="0" cellspacing="0" cellpadding="0">
              <tr>
                <td>
                  <span style="font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px;">
                    Gravity<span style="color: #15a350;">Rank</span>
                  </span>
                </td>
                <td align="right">
                  <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #15a350; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 9999px;">
                    GEO & SEO Intelligence
                  </span>
                </td>
              </tr>
            </table>
          </div>

          <!-- Main Body -->
          <div class="content">
            {content_html}
          </div>

          <!-- Footer -->
          <div class="footer">
            <p style="margin: 0 0 8px 0;">© 2026 GravityRank Inc. All rights reserved.</p>
            <p style="margin: 0; font-size: 11px;">
              Generative Engine Optimization & Search Intelligence Engine.
            </p>
          </div>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
"""

def get_audit_report_email_html(
    recipient_name: str,
    website_url: str,
    score: int = 78,
    pagespeed_score: int = 85,
    citability_score: int = 74,
    top_fixes: Optional[List[str]] = None,
    report_url: str = "https://gravityrank.com/dashboard/scan"
) -> str:
    """Template for sending Audit Report & Lead Magnet scan results."""
    fixes = top_fixes or [
        "Explicitly allow ClaudeBot and GPTBot in robots.txt for AI indexing.",
        "Fix heading structure to ensure a single high-priority H1 tag exists.",
        "Add JSON-LD Schema structured data for brand entity citation extraction."
    ]

    fixes_html = "".join([
        f"""<div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px;">
          <span style="color: #15a350; font-size: 16px; line-height: 1.2;">✓</span>
          <span style="font-size: 13px; color: #475569; line-height: 1.4;">{fix}</span>
        </div>""" for fix in fixes
    ])

    score_color = "#15a350" if score >= 80 else ("#f59e0b" if score >= 60 else "#ef4444")

    content = f"""
    <div style="text-align: center; margin-bottom: 28px;">
      <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">
        Your SEO & AI Visibility Audit is Ready
      </h1>
      <p style="font-size: 14px; color: #64748b; margin: 0;">
        Audited website: <strong style="color: #0f172a;">{website_url}</strong>
      </p>
    </div>

    <!-- Score Highlight Card -->
    <div style="background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%); border: 1px solid #bbf7d0; border-radius: 14px; padding: 24px; text-align: center; margin-bottom: 24px;">
      <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #15a350; letter-spacing: 0.5px; margin-bottom: 6px;">
        Overall Visibility Score
      </div>
      <div style="font-size: 48px; font-weight: 900; color: {score_color}; line-height: 1; margin-bottom: 12px;">
        {score}<span style="font-size: 20px; font-weight: 600; color: #94a3b8;">/100</span>
      </div>
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 16px; border-top: 1px solid #dcfce7; padding-top: 14px;">
        <tr>
          <td align="center" style="border-right: 1px solid #dcfce7; width: 50%;">
            <div style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 600;">Google PageSpeed</div>
            <div style="font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 2px;">{pagespeed_score}/100</div>
          </td>
          <td align="center" style="width: 50%;">
            <div style="font-size: 11px; color: #64748b; text-transform: uppercase; font-weight: 600;">AI Citability (GEO)</div>
            <div style="font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 2px;">{citability_score}/100</div>
          </td>
        </tr>
      </table>
    </div>

    <!-- Priority Action Items -->
    <div style="margin-bottom: 28px;">
      <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-bottom: 12px;">
        Priority Fixes Recommended:
      </div>
      <div class="card">
        {fixes_html}
      </div>
    </div>

    <!-- CTA Button -->
    <div style="text-align: center; margin-top: 28px;">
      <a href="{report_url}" class="btn">
        View Full Interactive Report →
      </a>
      <div style="font-size: 12px; color: #94a3b8; margin-top: 12px;">
        Generate 1-click AI code fixes & compare competitors in your dashboard.
      </div>
    </div>
    """
    return get_base_email_wrapper("Your GravityRank Audit Report", content)


def get_welcome_email_html(recipient_name: str, login_url: str = "https://gravityrank.com/sign-in") -> str:
    """Template for welcoming new users after registration."""
    name = recipient_name or "there"
    content = f"""
    <div style="margin-bottom: 24px;">
      <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0;">
        Welcome to GravityRank, {name}! 🚀
      </h1>
      <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 16px 0;">
        You're now equipped with developer-first tools to dominate both traditional Google search and the new era of generative AI search engines (ChatGPT, Claude, Perplexity, Gemini).
      </p>
    </div>

    <div class="card" style="margin-bottom: 24px;">
      <div style="font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 10px;">
        Quick Start in 3 Steps:
      </div>
      <div style="font-size: 13px; color: #475569; line-height: 1.6;">
        <strong>1. Run Your First Scan:</strong> Enter your website URL in the Command Center.<br>
        <strong>2. Check AI Bot Access:</strong> Verify if GPTBot, ClaudeBot, and PerplexityBot are permitted.<br>
        <strong>3. Apply AI Fixes:</strong> Use 1-click code patches to resolve SEO and schema gaps.
      </div>
    </div>

    <div style="text-align: center; margin-top: 28px;">
      <a href="{login_url}" class="btn">
        Open Your Dashboard →
      </a>
    </div>
    """
    return get_base_email_wrapper("Welcome to GravityRank", content)


def get_subscription_confirmed_email_html(
    recipient_name: str,
    plan_name: str = "Pro Plan",
    amount: str = "$18/month",
    dashboard_url: str = "https://gravityrank.com/dashboard"
) -> str:
    """Template for subscription payment confirmation."""
    content = f"""
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="font-size: 32px; margin-bottom: 8px;">🎉</div>
      <h1 style="font-size: 24px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">
        Subscription Confirmed!
      </h1>
      <p style="font-size: 14px; color: #64748b; margin: 0;">
        Your account has been upgraded to <strong>{plan_name}</strong>.
      </p>
    </div>

    <div class="card" style="margin-bottom: 24px;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td style="font-size: 13px; color: #64748b; padding: 6px 0;">Plan:</td>
          <td align="right" style="font-size: 13px; font-weight: 700; color: #0f172a;">{plan_name}</td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #64748b; padding: 6px 0;">Price:</td>
          <td align="right" style="font-size: 13px; font-weight: 700; color: #15a350;">{amount}</td>
        </tr>
        <tr>
          <td style="font-size: 13px; color: #64748b; padding: 6px 0;">Status:</td>
          <td align="right" style="font-size: 13px; font-weight: 700; color: #15a350;">Active</td>
        </tr>
      </table>
    </div>

    <div style="font-size: 13px; color: #475569; line-height: 1.6; margin-bottom: 24px;">
      All premium features are now unlocked: full action queue unblurred, Competitor Duels, live AI fix code generation, and elevated audit rate limits.
    </div>

    <div style="text-align: center;">
      <a href="{dashboard_url}" class="btn">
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
