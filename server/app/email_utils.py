import smtplib
from email.message import EmailMessage
from .config import settings

def send_credentials_email(to_email: str, name: str, password: str):
    msg = EmailMessage()
    msg["Subject"] = "Your account credentials for Retail Shop System"
    msg["From"] = settings.FROM_EMAIL
    msg["To"] = to_email
    msg.set_content(
        f"Hello {name},\n\n"
        f"Your account has been created.\n"
        f"Email: {to_email}\nPassword: {password}\n\n"
        f"Please change your password after first login.\n"
    )

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as smtp:
            smtp.starttls()
            smtp.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            smtp.send_message(msg)
        print(f"✅ Email sent successfully to {to_email}")
    except Exception as e:
        print(f"⚠️ Failed to send email to {to_email}: {e}")
        print("Email content:\n", msg)
