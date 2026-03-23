from flask import Flask
from flask_cors import CORS

from routes.tweet_routes import tweet_bp
from routes.analytics_routes import analytics_bp

def create_app() -> Flask:
    """
    Factory function for the real-time Vaccine Tweet Analysis Backend.
    Uses clean modular architecture.
    """
    app = Flask(__name__)
    CORS(app)  # Enable Cross-Origin requests for the React frontend

    # Register blueprints (Routes mapping to Services)
    app.register_blueprint(tweet_bp, url_prefix='/api')
    app.register_blueprint(analytics_bp, url_prefix='/api')

    return app

if __name__ == '__main__':
    print("=" * 60)
    print("  Vaccine Tweet Analysis Backend")
    print("  Status: Modular architecture active.")
    print("  Ontology Plugin: READY (see services/ontology_service.py)")
    print("=" * 60)
    
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)
