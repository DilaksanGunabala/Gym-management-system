"""
Email Service for sending notifications
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Service for sending emails"""

    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.EMAILS_FROM_EMAIL
        self.from_name = settings.EMAILS_FROM_NAME

    def is_configured(self) -> bool:
        """Check if email service is properly configured"""
        return bool(
            self.smtp_host and
            self.smtp_user and
            self.smtp_password and
            self.from_email
        )

    def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None
    ) -> bool:
        """
        Send an email

        Returns True if successful, False otherwise
        """
        if not self.is_configured():
            logger.warning(
                f"Email service not configured. Would have sent email to {to_email}: {subject}"
            )
            # Log the content for development purposes
            logger.info(f"Email content:\n{text_content or html_content}")
            return False

        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{self.from_name} <{self.from_email}>"
            msg["To"] = to_email

            # Add plain text version
            if text_content:
                part1 = MIMEText(text_content, "plain")
                msg.attach(part1)

            # Add HTML version
            part2 = MIMEText(html_content, "html")
            msg.attach(part2)

            # Connect and send
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.sendmail(self.from_email, to_email, msg.as_string())

            logger.info(f"Email sent successfully to {to_email}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False

    def send_welcome_email(
        self,
        to_email: str,
        first_name: str,
        temporary_password: str
    ) -> bool:
        """
        Send welcome email with temporary credentials
        """
        subject = f"Welcome to {settings.PROJECT_NAME} - Your Account Details"

        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #7C3AED, #06B6D4); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
                .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
                .credentials {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #7C3AED; }}
                .password {{ font-family: monospace; font-size: 18px; background: #f0f0f0; padding: 10px 15px; border-radius: 4px; display: inline-block; }}
                .warning {{ color: #dc2626; font-weight: bold; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to {settings.PROJECT_NAME}!</h1>
                </div>
                <div class="content">
                    <p>Hello <strong>{first_name}</strong>,</p>

                    <p>Your account has been created successfully. Below are your login credentials:</p>

                    <div class="credentials">
                        <p><strong>Email:</strong> {to_email}</p>
                        <p><strong>Temporary Password:</strong></p>
                        <p class="password">{temporary_password}</p>
                    </div>

                    <p class="warning">Important: You will be required to change your password on your first login.</p>

                    <p>For security reasons, please:</p>
                    <ul>
                        <li>Log in as soon as possible</li>
                        <li>Change your password immediately</li>
                        <li>Do not share your credentials with anyone</li>
                    </ul>

                    <p>If you have any questions, please contact your gym administrator.</p>

                    <p>Best regards,<br>The {settings.PROJECT_NAME} Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated message. Please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
        """

        text_content = f"""
        Welcome to {settings.PROJECT_NAME}!

        Hello {first_name},

        Your account has been created successfully. Below are your login credentials:

        Email: {to_email}
        Temporary Password: {temporary_password}

        IMPORTANT: You will be required to change your password on your first login.

        For security reasons, please:
        - Log in as soon as possible
        - Change your password immediately
        - Do not share your credentials with anyone

        If you have any questions, please contact your gym administrator.

        Best regards,
        The {settings.PROJECT_NAME} Team
        """

        return self.send_email(to_email, subject, html_content, text_content)


# Singleton instance
email_service = EmailService()
