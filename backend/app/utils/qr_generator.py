"""
QR Code Generation Utility
"""
import qrcode
import io
import base64
from typing import Optional


def generate_qr_code(data: str, size: int = 10, border: int = 2) -> bytes:
    """
    Generate QR code as PNG bytes

    Args:
        data: Data to encode in the QR code
        size: Size of QR code box (default: 10)
        border: Border size (default: 2)

    Returns:
        bytes: PNG image data
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=size,
        border=border,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to bytes
    img_buffer = io.BytesIO()
    img.save(img_buffer, format='PNG')
    img_buffer.seek(0)

    return img_buffer.getvalue()


def generate_qr_code_base64(data: str, size: int = 10, border: int = 2) -> str:
    """
    Generate QR code as base64-encoded string

    Args:
        data: Data to encode in the QR code
        size: Size of QR code box (default: 10)
        border: Border size (default: 2)

    Returns:
        str: Base64-encoded PNG image
    """
    qr_bytes = generate_qr_code(data, size, border)
    return base64.b64encode(qr_bytes).decode('utf-8')


def generate_member_qr_code(user_id: int, branch_id: Optional[int] = None) -> str:
    """
    Generate QR code for member check-in

    The QR code contains a JSON-formatted string with user_id and optional branch_id

    Args:
        user_id: ID of the user/member
        branch_id: Optional branch ID

    Returns:
        str: Base64-encoded PNG QR code
    """
    import json
    data = {
        "user_id": user_id,
        "type": "member_checkin"
    }
    if branch_id:
        data["branch_id"] = branch_id

    qr_data = json.dumps(data)
    return generate_qr_code_base64(qr_data)
