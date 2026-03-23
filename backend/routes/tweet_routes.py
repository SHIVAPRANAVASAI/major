from flask import Blueprint, request, jsonify
from services.ontology_service import process_with_ontology as analyze_text
from storage.tweet_store import save_tweet

tweet_bp = Blueprint('tweet_bp', __name__)

@tweet_bp.route('/analyzeTweet', methods=['POST'])
def analyze_tweet():
    """
    Endpoint for receiving a real-time tweet and parsing the payload.
    It passes the text to the NLP service to extract semantic attributes.
    """
    data = request.get_json()
    
    if not data or 'text' not in data:
        return jsonify({"error": "Missing 'text' in request body"}), 400
        
    text = data['text']
    
    # 1. Ask NLP service to extract knowledge
    nlp_result = analyze_text(text)
    
    # 2. Add raw text to result payload
    response_payload = {
        "tweet": text,
        "vaccine": nlp_result["vaccine"],
        "sideEffect": nlp_result["sideEffect"],
        "sentiment": nlp_result["sentiment"],
        "semanticReady": True  # True to signal that properties are ready for future ontology injection
    }
    
    # 3. Store result to persistent storage
    save_tweet(response_payload)
    
    # 4. Return immediately to the client
    return jsonify(response_payload), 200
