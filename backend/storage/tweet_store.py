import json
import os
import threading
from datetime import datetime

STORAGE_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'tweets.json')
file_lock = threading.Lock()

def _ensure_file_exists():
    if not os.path.exists(STORAGE_FILE):
        os.makedirs(os.path.dirname(STORAGE_FILE), exist_ok=True)
        with open(STORAGE_FILE, 'w') as f:
            json.dump([], f)

def get_all_tweets():
    _ensure_file_exists()
    with file_lock:
        with open(STORAGE_FILE, 'r') as f:
            try:
                return json.load(f)
            except json.JSONDecodeError:
                return []

def save_tweet(tweet_data):
    _ensure_file_exists()
    
    # Add timestamp for timeline analytics if not present
    if "timestamp" not in tweet_data:
        tweet_data["timestamp"] = datetime.now().isoformat()
        
    with file_lock:
        try:
            with open(STORAGE_FILE, 'r') as f:
                tweets = json.load(f)
        except json.JSONDecodeError:
            tweets = []
        
        tweets.append(tweet_data)

        with open(STORAGE_FILE, 'w') as f:
            json.dump(tweets, f, indent=2)
