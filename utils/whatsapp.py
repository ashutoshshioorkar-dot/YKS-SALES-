def send_whatsapp_message(phone, message):
    if not phone.startswith('+91'):
        phone = '+91' + phone
    # Simulated WhatsApp API integration
    print(f"Sending WhatsApp to {phone}: {message}")
    return True
