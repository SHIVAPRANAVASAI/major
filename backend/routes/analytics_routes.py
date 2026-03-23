from flask import Blueprint, jsonify
from services.analytics_service import get_analytics_stats

analytics_bp = Blueprint('analytics_bp', __name__)

@analytics_bp.route('/analytics', methods=['GET'])
def get_analytics():
    """
    Endpoint exposing aggregated statistics populated from saved tweets.
    """
    stats = get_analytics_stats()
    return jsonify(stats), 200
