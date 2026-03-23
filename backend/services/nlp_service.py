import re

VACCINE_KEYWORDS = {
    "covaxin": "covaxin",
    "covishield": "covishield",
    "pfizer": "pfizer"
}

SIDE_EFFECT_KEYWORDS = [
    "fever", "headache", "pain", "tired", "weakness"
]

def analyze_text(text: str) -> dict:
    """
    NLP service logic for extracting vaccine names, side effects, and sentiment.
    Matches the required simple keyword-based detection.
    """
    lower_text = text.lower()
    
    # Extract Vaccine
    detected_vaccine = "unknown"
    for kw, label in VACCINE_KEYWORDS.items():
        if kw in lower_text:
            detected_vaccine = label
            break

    # Extract Side Effects
    detected_side_effects = []
    for effect in SIDE_EFFECT_KEYWORDS:
        if effect in lower_text:
            detected_side_effects.append(effect)

    # Sentiment Rules
    negative_words = ["fever", "pain", "bad", "problem", "side effect"]
    positive_words = ["safe", "good", "protected", "happy"]
    
    sentiment = "neutral"
    
    # Check negative first
    if any(word in lower_text for word in negative_words):
        sentiment = "negative"
    elif any(word in lower_text for word in positive_words):
        sentiment = "positive"

    return {
        "vaccine": detected_vaccine,
        "sideEffect": detected_side_effects,
        "sentiment": sentiment
    }
