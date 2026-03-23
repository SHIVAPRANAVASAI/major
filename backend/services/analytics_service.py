from collections import defaultdict
from datetime import datetime
from storage.tweet_store import get_all_tweets

def get_analytics_stats() -> dict:
    """
    Compute structured JSON response for full dashboard analytics.
    Returns: sentimentStats, sideEffectFrequency, vaccineStats, timeline.
    """
    tweets = get_all_tweets()
    
    total = len(tweets)
    
    sentiment_stats = {
        "positive": 0,
        "negative": 0,
        "neutral": 0
    }
    
    vaccine_stats = {
        "covaxin": 0,
        "covishield": 0,
        "pfizer": 0
    }
    
    side_effect_freq = defaultdict(int)
    timeline_counts = defaultdict(int)

    for t in tweets:
        # Sentiment
        sent = t.get("sentiment", "neutral").lower()
        if sent in sentiment_stats:
            sentiment_stats[sent] += 1

        # Vaccine
        vax = t.get("vaccine", "unknown").lower()
        if vax in vaccine_stats:
            vaccine_stats[vax] += 1

        # Side effects
        effects = t.get("sideEffect", [])
        for effect in effects:
            side_effect_freq[effect.lower()] += 1
            
        # Timeline (tweets per hour based on HH:00)
        timestamp_str = t.get("timestamp")
        if timestamp_str:
            try:
                dt = datetime.fromisoformat(timestamp_str)
                time_key = dt.strftime("%H:00")
                timeline_counts[time_key] += 1
            except ValueError:
                pass

    # Format timeline as a list of dicts sorted by time
    timeline = [{"time": k, "count": v} for k, v in sorted(timeline_counts.items())]

    return {
        "totalTweets": total,
        "sentimentStats": sentiment_stats,
        "sideEffectFrequency": dict(side_effect_freq),
        "vaccineStats": vaccine_stats,
        "timeline": timeline
    }
