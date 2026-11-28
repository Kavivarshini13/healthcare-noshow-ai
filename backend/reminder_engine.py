"""
Personalized Healthcare Appointment Reminder Generation Engine.

Produces friendly, clear, and supportive patient reminders tailored by
appointment context, tone, channel, health tips preference, and language.
Supports optional Gemini API generation when GEMINI_API_KEY is configured,
with a deterministic Healthcare NLG fallback when no external key is set.
"""

from __future__ import annotations

import os
from typing import Any

import requests

MONTH_NAMES = [
    "",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
]

HEALTH_TIPS_BY_TYPE: dict[str, dict[str, str]] = {
    "General Consultation": {
        "English": "Tip: Bring a list of any current medications or symptoms you'd like to discuss, and stay hydrated before your visit.",
        "Spanish": "Consejo: Traiga una lista de sus medicamentos actuales o síntomas que desee comentar y manténgase hidratado.",
        "French": "Conseil : Apportez la liste de vos médicaments actuels ou symptômes à aborder, et restez bien hydraté.",
        "Hindi": "स्वास्थ्य सुझाव: अपनी वर्तमान दवाओं और लक्षणों की सूची साथ लाएं और जांच से पहले पर्याप्त पानी पिएं।",
        "Tamil": "ஆலோசனை: நீங்கள் எடுத்துக்கொள்ளும் மருந்துகள் மற்றும் அறிகுறிகளின் பட்டியலை உடன் கொண்டு வாருங்கள்.",
    },
    "Specialist": {
        "English": "Tip: Please arrive 15 minutes early with any prior lab reports, referrals, or imaging records.",
        "Spanish": "Consejo: Por favor llegue 15 minutos antes con sus análisis previos, referencias o estudios médicos.",
        "French": "Conseil : Veuillez arriver 15 minutes à l'avance avec vos examens, ordonnances ou résultats précédents.",
        "Hindi": "स्वास्थ्य सुझाव: कृपया पिछली जांच रिपोर्ट और रेफरल दस्तावेज़ों के साथ 15 मिनट पहले पहुंचें।",
        "Tamil": "ஆலோசனை: முந்தைய பரிசோதனை அறிக்கைகளுடன் 15 நிமிடங்கள் முன்னதாக வருமாறு கேட்டுக்கொள்கிறோம்.",
    },
    "Follow-up": {
        "English": "Tip: Note how you have been feeling since your last visit so your doctor can fine-tune your care plan.",
        "Spanish": "Consejo: Anote cómo se ha sentido desde su última visita para ajustar su plan de cuidado.",
        "French": "Conseil : Notez comment vous vous êtes senti depuis votre dernière visite pour ajuster votre suivi.",
        "Hindi": "स्वास्थ्य सुझाव: पिछली विज़िट के बाद से अपनी तबीयत के बारे में नोट कर लें ताकि डॉक्टर बेहतर सलाह दे सकें।",
        "Tamil": "ஆலோசனை: கடந்த வருகைக்குப் பிறகு உங்கள் உடல்நிலை எப்படி உள்ளது என்பதைக் குறித்து வைத்துக் கொள்ளுங்கள்.",
    },
    "Diagnostic / Lab": {
        "English": "Tip: Check if fasting is required for your test, wear comfortable clothing, and carry your ID and test slip.",
        "Spanish": "Consejo: Verifique si requiere ayuno, use ropa cómoda y lleve su identificación.",
        "French": "Conseil : Vérifiez si vous devez être à jeun, portez des vêtements confortables et apportez votre pièce d'identité.",
        "Hindi": "स्वास्थ्य सुझाव: जांच के लिए खाली पेट रहने की आवश्यकता जांच लें, आरामदायक कपड़े पहनें और आईडी साथ लाएं।",
        "Tamil": "ஆலோசனை: பரிசோதனைக்கு வெறும் வயிற்றில் வர வேண்டுமா என்பதை உறுதிசெய்து, அடையாள அட்டையைக் கொண்டு வாருங்கள்.",
    },
    "Dental": {
        "English": "Tip: Brush and floss gently before your visit and let the dental team know if you have any sensitivity.",
        "Spanish": "Consejo: Cepíllese suavemente antes de su cita e informe al equipo si siente sensibilidad dental.",
        "French": "Conseil : Brossez-vous doucement les dents avant la visite et signalez toute sensibilité.",
        "Hindi": "स्वास्थ्य सुझाव: अपॉइंटमेंट से पहले हल्के हाथों से ब्रश करें और किसी भी संवेदनशीलता की जानकारी दें।",
        "Tamil": "ஆலோசனை: வருகைக்கு முன் மெதுவாகப் பல் துலக்கி, ஏதேனும் கூச்சம் இருந்தால் மருத்துவரிடம் தெரிவிக்கவும்.",
    },
    "Physiotherapy": {
        "English": "Tip: Wear loose, comfortable athletic clothing and supportive shoes for movement exercises.",
        "Spanish": "Consejo: Use ropa cómoda y calzado adecuado para realizar los ejercicios de movilidad.",
        "French": "Conseil : Portez des vêtements souples et des chaussures confortables pour vos exercices.",
        "Hindi": "स्वास्थ्य सुझाव: व्यायाम सत्र के लिए ढीले और आरामदायक कपड़े तथा सपोर्टिव जूते पहनें।",
        "Tamil": "ஆலோசனை: உடற்பயிற்சிக்கு ஏற்ற தளர்வான, வசதியான உடை மற்றும் காலணிகளை அணிந்து வாருங்கள்.",
    },
    "Vaccination": {
        "English": "Tip: Wear a short-sleeved shirt for easy access, carry your vaccination card, and plan to rest for 15 minutes afterward.",
        "Spanish": "Consejo: Use manga corta, lleve su cartilla de vacunación y descanse 15 minutos después.",
        "French": "Conseil : Portez un haut à manches courtes, apportez votre carnet vaccinal et prévoyez 15 minutes de repos après.",
        "Hindi": "स्वास्थ्य सुझाव: आधी बांह के कपड़े पहनें, टीकाकरण कार्ड साथ लाएं और टीके के बाद 15 मिनट आराम करें।",
        "Tamil": "ஆலோசனை: குறுகிய கை சட்டை அணிந்து, தடுப்பூசி அட்டையை எடுத்து வரவும்.",
    },
}


def _format_hour_12h(hour_24: int) -> str:
    h = max(0, min(23, int(hour_24)))
    suffix = "AM" if h < 12 else "PM"
    h12 = h % 12
    if h12 == 0:
        h12 = 12
    return f"{h12}:00 {suffix}"


def _build_local_reminder(payload: dict[str, Any]) -> str:
    name = str(payload.get("name") or "Patient").strip()
    appt_type = str(payload.get("appointment_type") or "General Consultation")
    day = str(payload.get("day_of_week") or "Monday")
    hour = int(payload.get("appointment_hour") or 10)
    month_num = int(payload.get("appointment_month") or 1)
    week_num = int(payload.get("appointment_week") or 1)
    distance = float(payload.get("distance_km") or 0)
    tone = str(payload.get("tone") or "Friendly & Supportive")
    channel = str(payload.get("channel") or "SMS (Text Message)")
    include_tips = str(payload.get("include_health_tips") or "Yes") == "Yes"
    language = str(payload.get("language") or "English")

    time_str = _format_hour_12h(hour)
    month_name = MONTH_NAMES[month_num] if 1 <= month_num <= 12 else f"Month {month_num}"

    travel_note_en = (
        f" Since you are traveling about {distance:.1f} km, we recommend leaving a few minutes early for a smooth check-in."
        if distance >= 12.0
        else ""
    )

    tip_map = HEALTH_TIPS_BY_TYPE.get(appt_type, HEALTH_TIPS_BY_TYPE["General Consultation"])
    tip_text = tip_map.get(language, tip_map["English"]) if include_tips else ""

    if language == "Spanish":
        if tone == "Short & Formal":
            body = (
                f"Estimado/a {name},\n\n"
                f"Recordatorio: Tiene una cita de {appt_type} programada para el {day} "
                f"(Semana {week_num}, {month_name}) a las {time_str}. "
                f"Por favor confirme su asistencia o comuníquese con la clínica si necesita reprogramar."
            )
        else:
            body = (
                f"Hola {name},\n\n"
                f"Este es un cordial recordatorio sobre su próxima cita de {appt_type} "
                f"programada para el {day} ({month_name}, Semana {week_num}) a las {time_str}. "
                f"¡Esperamos verlo/a pronto! Si no puede asistir, por favor contáctenos para reprogramar."
            )
        if tip_text:
            body += f"\n\n{tip_text}"
        body += "\n\n¡Su salud nos importa!"
        return body

    if language == "French":
        if tone == "Short & Formal":
            body = (
                f"Bonjour {name},\n\n"
                f"Rappel : Vous avez un rendez-vous ({appt_type}) prévu le {day} "
                f"({month_name}, Semaine {week_num}) à {time_str}. "
                f"Merci de confirmer votre présence ou de nous contacter pour reporter."
            )
        else:
            body = (
                f"Bonjour {name},\n\n"
                f"Ceci est un rappel amical concernant votre rendez-vous de {appt_type} "
                f"prévu le {day} ({month_name}, Semaine {week_num}) à {time_str}. "
                f"Nous avons hâte de vous accueillir ! En cas d'empêchement, contactez la clinique."
            )
        if tip_text:
            body += f"\n\n{tip_text}"
        body += "\n\nVotre santé compte pour nous !"
        return body

    if language == "Hindi":
        body = (
            f"नमस्ते {name},\n\n"
            f"यह आपकी आगामी {appt_type} अपॉइंटमेंट का एक स्नेहपूर्ण रिमाइंडर है, जो {day} "
            f"({month_name}, सप्ताह {week_num}) को {time_str} बजे निर्धारित है। "
            f"कृपया समय पर पधारें। यदि आप नहीं आ सकते, तो कृपया क्लिनिक से संपर्क करके समय बदलवा लें।"
        )
        if tip_text:
            body += f"\n\n{tip_text}"
        body += "\n\nआपका स्वास्थ्य हमारे लिए महत्वपूर्ण है!"
        return body

    if language == "Tamil":
        body = (
            f"வணக்கம் {name},\n\n"
            f"உங்கள் {appt_type} மருத்துவ சந்திப்பு {day} ({month_name}, வாரம் {week_num}) "
            f"அன்று {time_str} மணிக்கு திட்டமிடப்பட்டுள்ளது என்பதை அன்புடன் நினைவூட்டுகிறோம். "
            f"வர இயலாத பட்சத்தில் கிளினிக்கைத் தொடர்பு கொண்டு நேரத்தை மாற்றிக்கொள்ளவும்."
        )
        if tip_text:
            body += f"\n\n{tip_text}"
        body += "\n\nஉங்கள் நலன் எங்களுக்கு மிகவும் முக்கியம்!"
        return body

    # Default: English
    if tone == "Short & Formal":
        body = (
            f"Dear {name},\n\n"
            f"Reminder: You have a {appt_type} appointment scheduled for {day} "
            f"({month_name}, Week {week_num}) at {time_str}. "
            f"Please arrive on time or contact the clinic in advance if you need to reschedule."
        )
    elif tone in {"Health Tips", "With Health Tips"}:
        body = (
            f"Hi {name},\n\n"
            f"Your health matters! Don't forget your upcoming {appt_type} appointment on "
            f"{day} ({month_name}, Week {week_num}) at {time_str}.{travel_note_en} "
            f"A small step today makes a big difference for a healthier tomorrow."
        )
    else:
        # Friendly & Supportive
        body = (
            f"Hello {name},\n\n"
            f"This is a friendly reminder about your upcoming {appt_type} appointment "
            f"scheduled for {day} ({month_name}, Week {week_num}) at {time_str}.{travel_note_en} "
            f"Please make sure you are able to attend. If anything comes up, kindly contact the clinic to reschedule."
        )

    if tip_text:
        body += f"\n\n{tip_text}"

    if channel == "Email":
        body = (
            f"Subject: Appointment Reminder – {appt_type} on {day} at {time_str}\n\n"
            + body
            + "\n\nWarm regards,\nHealthcare AI Care Coordination Team"
        )
    elif channel == "Voice Call Script":
        body = (
            f"[Automated Courtesy Call Script]\n\n"
            + body
            + "\n\n[Prompt: Press 1 to confirm your visit, or Press 2 to speak with scheduling.]"
        )
    else:
        body += "\n\nYour health matters to us!"

    return body


def generate_reminder(payload: dict[str, Any]) -> dict[str, Any]:
    """
    Generate a personalized patient reminder. Uses Gemini API if GEMINI_API_KEY
    is set in the environment; otherwise uses the built-in Healthcare NLG Engine.
    """
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    channel = str(payload.get("channel") or "SMS (Text Message)")
    tone = str(payload.get("tone") or "Friendly & Supportive")
    language = str(payload.get("language") or "English")
    include_tips = str(payload.get("include_health_tips") or "Yes")

    prompt_preview = (
        f"Generate a {tone.lower()} {channel} reminder in {language} for "
        f"{payload.get('name', 'Patient')} ({payload.get('appointment_type', 'General Consultation')} "
        f"on {payload.get('day_of_week', 'Monday')} at {_format_hour_12h(int(payload.get('appointment_hour', 10)))}). "
        f"Include health tips: {include_tips}. Keep tone warm and never disclose ML risk scores."
    )

    if api_key:
        try:
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"gemini-2.0-flash:generateContent?key={api_key}"
            )
            resp = requests.post(
                url,
                json={
                    "contents": [
                        {
                            "parts": [
                                {
                                    "text": (
                                        "You are a compassionate healthcare clinic assistant. "
                                        + prompt_preview
                                        + f" Patient age: {payload.get('age')}, travel distance: {payload.get('distance_km')} km."
                                    )
                                }
                            ]
                        }
                    ]
                },
                timeout=12,
            )
            if resp.ok:
                data = resp.json()
                text = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "")
                    .strip()
                )
                if text:
                    return {
                        "message": text,
                        "promptPreview": prompt_preview,
                        "engine": "Gemini Generative AI API",
                        "channel": channel,
                        "tone": tone,
                        "language": language,
                    }
        except Exception:
            pass

    message = _build_local_reminder(payload)
    return {
        "message": message,
        "promptPreview": prompt_preview,
        "engine": "Healthcare NLG Template Engine (Local)",
        "channel": channel,
        "tone": tone,
        "language": language,
    }
