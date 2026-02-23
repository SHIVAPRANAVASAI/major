"""
=============================================================================
Semantic Knowledge Driven Opinion Mining and Classification
of COVID-19 Vaccination Data

Backend: Flask REST API
Architecture: Hybrid ML (RandomForest) + VADER Sentiment + Rule-Based Engine

Key Modules:
  1. COVID-19 Classifier  — RandomForest Supervised Learning
  2. Sentiment Analyzer   — VADER (Valence Aware Dictionary & sEntiment Reasoner)
  3. Knowledge Engine     — Python Rule-Based Inference Engine (Semantic Reasoning)
  4. Recommendation Layer — Treatment mapping based on inferred risk

Academic Note:
  The semantic knowledge layer encodes domain expert knowledge as IF-THEN
  production rules. These rules act as an ontology-inspired inference mechanism
  that bridges statistical ML outputs with structured medical reasoning —
  analogous to how knowledge graphs relate concepts through semantic properties.
=============================================================================
"""

import os
import numpy as np
import pandas as pd
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- Sentiment Analysis (VADER) ---
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# --- Machine Learning ---
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score

# -----------------------------------------------------------------------
app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from React frontend

# -----------------------------------------------------------------------
# MODULE 1: SYNTHETIC TRAINING DATA GENERATION & MODEL TRAINING
# -----------------------------------------------------------------------
# In a real research scenario, actual COVID-19 survey/patient datasets
# (e.g., WHO, Kaggle COVID datasets) would be used. Here we generate
# representative synthetic data that mirrors real-world distributions.
# -----------------------------------------------------------------------

def generate_synthetic_dataset(n=1200):
    """
    Generate a synthetic dataset simulating COVID-19 patient records.
    Features:
      - age              : Patient age (18–85)
      - symptoms_score   : Self-reported severity (1–10)
      - vaccinated       : Binary (0 = No, 1 = Yes)
    Target:
      - covid_positive   : Binary (0 = Negative, 1 = Positive)

    Domain Rules embedded in generation:
      - Higher symptoms_score → more likely positive
      - Vaccinated → less likely positive (vaccine efficacy)
      - Elderly + unvaccinated → highest risk
    """
    np.random.seed(42)
    records = []

    for _ in range(n):
        age = np.random.randint(18, 86)
        symptoms_score = np.random.randint(1, 11)
        vaccinated = np.random.choice([0, 1], p=[0.45, 0.55])

        # Probability of being COVID positive — encodes medical domain knowledge
        base_prob = 0.1
        base_prob += (symptoms_score / 10) * 0.55   # symptom severity heavily influences
        base_prob -= vaccinated * 0.30               # vaccination reduces risk
        base_prob += (age / 85) * 0.15              # age adds marginal risk
        base_prob = np.clip(base_prob, 0.05, 0.95)

        covid_positive = np.random.choice([1, 0], p=[base_prob, 1 - base_prob])
        records.append([age, symptoms_score, vaccinated, covid_positive])

    df = pd.DataFrame(records, columns=['age', 'symptoms_score', 'vaccinated', 'covid_positive'])
    return df


def train_covid_classifier():
    """
    Train a RandomForest Classifier for COVID-19 prediction.

    RandomForest is chosen because:
      1. Handles non-linear relationships between features
      2. Resistant to overfitting via ensemble averaging
      3. Feature importance is interpretable for academic analysis
      4. Robust to small datasets and noise
    """
    df = generate_synthetic_dataset(n=1200)

    X = df[['age', 'symptoms_score', 'vaccinated']]
    y = df['covid_positive']

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # --- RandomForest with tuned hyperparameters ---
    clf = RandomForestClassifier(
        n_estimators=150,       # 150 decision trees
        max_depth=8,            # limit depth to prevent overfitting
        min_samples_split=5,
        random_state=42,
        class_weight='balanced' # handle class imbalance
    )
    clf.fit(X_train, y_train)

    # Evaluate model
    y_pred = clf.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"[ML Classifier] RandomForest Accuracy: {acc:.4f} ({acc*100:.2f}%)")
    print(f"[ML Classifier] Feature Importances: {dict(zip(['age','symptoms_score','vaccinated'], clf.feature_importances_.round(4)))}")

    return clf, acc


# Train the classifier on application startup
print("[System] Training COVID-19 classifier on synthetic dataset...")
COVID_CLASSIFIER, MODEL_ACCURACY = train_covid_classifier()
print(f"[System] Model ready. Accuracy: {MODEL_ACCURACY*100:.2f}%")


# -----------------------------------------------------------------------
# MODULE 2: VADER SENTIMENT ANALYSIS ENGINE
# -----------------------------------------------------------------------
# VADER (Valence Aware Dictionary and sEntiment Reasoner) is a lexicon
# and rule-based sentiment analysis tool specifically designed for
# social media text. It is ideal for COVID-19 vaccine opinion mining
# because it handles:
#   - Medical/scientific terminology
#   - Punctuation emphasis ("!!!")
#   - ALL CAPS intensifiers
#   - Degree modifiers ("very", "extremely")
# -----------------------------------------------------------------------

SENTIMENT_ANALYZER = SentimentIntensityAnalyzer()


def analyze_sentiment(text: str) -> dict:
    """
    Perform VADER sentiment analysis on vaccination opinion text.

    Returns:
      compound : Overall sentiment score (-1.0 to +1.0)
      pos      : Proportion of positive sentiment
      neu      : Proportion of neutral sentiment
      neg      : Proportion of negative sentiment
      label    : Human-readable sentiment category
    """
    if not text or not text.strip():
        return {
            'compound': 0.0, 'pos': 0.0, 'neu': 1.0, 'neg': 0.0,
            'label': 'Neutral', 'description': 'No opinion text provided.'
        }

    scores = SENTIMENT_ANALYZER.polarity_scores(text)
    compound = scores['compound']

    # VADER classification thresholds (standard in literature)
    if compound >= 0.05:
        label = 'Positive'
        description = 'Respondent holds a favorable view toward vaccination.'
    elif compound <= -0.05:
        label = 'Negative'
        description = 'Respondent holds an unfavorable view toward vaccination.'
    else:
        label = 'Neutral'
        description = 'Respondent expressed no strong opinion on vaccination.'

    return {
        'compound': round(compound, 4),
        'pos': round(scores['pos'], 4),
        'neu': round(scores['neu'], 4),
        'neg': round(scores['neg'], 4),
        'label': label,
        'description': description
    }


# -----------------------------------------------------------------------
# MODULE 3: SEMANTIC KNOWLEDGE-DRIVEN RULE ENGINE
# -----------------------------------------------------------------------
# This module implements a forward-chaining inference engine using
# explicitly encoded domain expert knowledge as IF-THEN production rules.
#
# WHY THIS IS "SEMANTIC":
#   Semantic reasoning means deriving new knowledge from existing facts by
#   understanding the meaning (semantics) of the relationships between
#   concepts — not just pattern matching.
#
#   In this engine:
#   - 'covid_positive', 'vaccinated', 'symptoms_score', 'sentiment_label'
#     are semantic entities (concepts with meaning in the COVID-19 domain)
#   - The rules encode relationships like:
#       COVID_Positive AND Unvaccinated AND HighSymptoms → HighRisk
#     This is analogous to a Description Logic axiom or OWL restriction,
#     but implemented in pure Python for portability.
#
# FORWARD CHAINING:
#   Given input facts, the engine fires matching rules and infers new facts
#   (risk level, recommendations) — exactly as a knowledge base reasoner would.
# -----------------------------------------------------------------------

class SemanticKnowledgeEngine:
    """
    Rule-Based Inference Engine for COVID-19 Risk Classification.

    Encodes medical domain knowledge as structured IF-THEN production rules.
    Acts as the 'semantic layer' that interprets ML + NLP outputs through
    domain-expert logic — bridging statistical results with structured reasoning.
    """

    # Risk constants (semantic concepts)
    RISK_HIGH       = "High Risk"
    RISK_MEDIUM     = "Medium Risk"
    RISK_LOW        = "Low Risk"
    RISK_ADVISORY   = "Advisory Risk"

    # Threshold constants (domain knowledge parameters)
    HIGH_SYMPTOM_THRESHOLD = 6  # symptoms score ≥ 6 is "high"
    STRONG_NEG_SENTIMENT   = -0.4  # compound score ≤ -0.4 is "strongly negative"

    def infer_risk(self, covid_positive: bool, vaccinated: bool,
                   symptoms_score: int, sentiment_compound: float) -> dict:
        """
        Forward-chaining inference over production rules.

        Working Memory (Input Facts):
          - covid_positive    : bool — ML prediction output
          - vaccinated        : bool — from user input
          - symptoms_score    : int (1–10) — from user input
          - sentiment_compound: float — VADER output

        Inferred Facts (Output):
          - risk_level        : Semantic risk category
          - rule_fired        : Which rule was triggered (explainability)
          - reasoning_chain   : Natural language explanation of inference
        """

        facts = {
            'covid_positive': covid_positive,
            'vaccinated': vaccinated,
            'high_symptoms': symptoms_score >= self.HIGH_SYMPTOM_THRESHOLD,
            'strong_negative_sentiment': sentiment_compound <= self.STRONG_NEG_SENTIMENT,
            'symptoms_score': symptoms_score
        }

        # ---------------------------------------------------------------
        # RULE BASE — Production Rules (ordered by severity)
        # Each rule: (condition_function, risk_level, rule_id, explanation)
        # ---------------------------------------------------------------
        rules = [

            # RULE R1: Critical Risk — COVID Positive + Unvaccinated + High Symptoms
            # Semantic: A person who is infected, unprotected, and severely symptomatic
            # represents the highest clinical risk category.
            {
                'id': 'R1',
                'condition': lambda f: f['covid_positive'] and not f['vaccinated'] and f['high_symptoms'],
                'risk': self.RISK_HIGH,
                'reasoning': (
                    "RULE R1 FIRED: Patient is COVID-19 Positive AND Unvaccinated AND "
                    f"High Symptoms (score={symptoms_score}≥{self.HIGH_SYMPTOM_THRESHOLD}). "
                    "This triple conjunction indicates critical clinical vulnerability. "
                    "Immediate medical intervention is warranted."
                )
            },

            # RULE R2: Moderate Risk — COVID Positive + Vaccinated
            # Semantic: Vaccination provides partial immunity, reducing severity,
            # but active infection still requires managed care.
            {
                'id': 'R2',
                'condition': lambda f: f['covid_positive'] and f['vaccinated'],
                'risk': self.RISK_MEDIUM,
                'reasoning': (
                    "RULE R2 FIRED: Patient is COVID-19 Positive AND Vaccinated. "
                    "Vaccination reduces severity (vaccine efficacy: ~70–95%). "
                    "Managed home isolation with medical monitoring is recommended."
                )
            },

            # RULE R3: Extended High Risk — Positive + Unvaccinated (any symptom level)
            # Semantic: Even with lower symptoms, unvaccinated positive cases
            # can escalate rapidly.
            {
                'id': 'R3',
                'condition': lambda f: f['covid_positive'] and not f['vaccinated'],
                'risk': self.RISK_HIGH,
                'reasoning': (
                    "RULE R3 FIRED: Patient is COVID-19 Positive AND Unvaccinated. "
                    f"Symptom score={symptoms_score} (below high threshold) but lack "
                    "of vaccination increases risk of deterioration. "
                    "Medical supervision recommended."
                )
            },

            # RULE R4: Advisory Risk — Negative but Strong Negative Vaccine Sentiment
            # Semantic: A COVID-negative person with strong anti-vaccine opinion
            # represents a public health risk — vaccine hesitancy increases
            # population vulnerability (herd immunity concern).
            {
                'id': 'R4',
                'condition': lambda f: not f['covid_positive'] and f['strong_negative_sentiment'],
                'risk': self.RISK_ADVISORY,
                'reasoning': (
                    f"RULE R4 FIRED: Patient is COVID-19 Negative BUT expresses "
                    f"Strong Negative Vaccine Sentiment (compound={sentiment_compound:.3f}≤{self.STRONG_NEG_SENTIMENT}). "
                    "Vaccine hesitancy is a public health concern. "
                    "Counseling and awareness programs are recommended."
                )
            },

            # RULE R5 (Default): Low Risk — COVID Negative
            # Semantic: A COVID-negative individual with no adverse sentiment
            # requires only routine preventive monitoring.
            {
                'id': 'R5',
                'condition': lambda f: not f['covid_positive'],
                'risk': self.RISK_LOW,
                'reasoning': (
                    "RULE R5 FIRED: Patient is COVID-19 Negative. "
                    "Standard preventive health monitoring is sufficient. "
                    "Vaccination (if not done) is recommended for future protection."
                )
            },
        ]

        # Forward chaining: fire the FIRST matching rule
        for rule in rules:
            if rule['condition'](facts):
                return {
                    'risk_level': rule['risk'],
                    'rule_fired': rule['id'],
                    'reasoning_chain': rule['reasoning'],
                    'working_memory': {
                        'covid_positive': covid_positive,
                        'vaccinated': vaccinated,
                        'high_symptoms': facts['high_symptoms'],
                        'strong_negative_sentiment': facts['strong_negative_sentiment']
                    }
                }

        # Fallback (should never reach here with R5 as default)
        return {
            'risk_level': self.RISK_LOW,
            'rule_fired': 'R_DEFAULT',
            'reasoning_chain': 'Default rule: No specific risk factors identified.',
            'working_memory': facts
        }


# -----------------------------------------------------------------------
# MODULE 4: TREATMENT RECOMMENDATION KNOWLEDGE BASE
# -----------------------------------------------------------------------
# Maps inferred risk levels to structured clinical recommendations.
# This constitutes the 'action' component of the production rule system.
# -----------------------------------------------------------------------

TREATMENT_KNOWLEDGE_BASE = {
    SemanticKnowledgeEngine.RISK_HIGH: {
        'primary': 'Immediate Medical Consultation',
        'actions': [
            'Contact healthcare provider or emergency services immediately',
            'RT-PCR confirmation test required',
            'Strict home quarantine (minimum 14 days) or hospitalization if severe',
            'Monitor oxygen saturation (SpO₂ > 95% threshold)',
            'Antiviral treatment (under physician supervision)',
            'Immediate family members should self-isolate and get tested'
        ],
        'urgency': 'CRITICAL',
        'color_code': '#FF4444'
    },
    SemanticKnowledgeEngine.RISK_MEDIUM: {
        'primary': 'Home Isolation + Medication',
        'actions': [
            'Self-isolate for 7–10 days; avoid contact with vulnerable individuals',
            'Symptomatic treatment: antipyretics, hydration, rest',
            'Telemedicine follow-up with physician within 24–48 hours',
            'Monitor symptoms; seek emergency care if breathlessness develops',
            'Maintain nutrition; zinc and Vitamin D supplementation (doctor-advised)',
            'Wear N95 mask if sharing space with family members'
        ],
        'urgency': 'MODERATE',
        'color_code': '#FF8800'
    },
    SemanticKnowledgeEngine.RISK_LOW: {
        'primary': 'Preventive Monitoring',
        'actions': [
            'Continue standard COVID-19 preventive practices (masking in crowded areas)',
            'Complete vaccination schedule if not fully vaccinated',
            'Schedule routine health check-up if symptoms persist',
            'Maintain hand hygiene and respiratory etiquette',
            'Stay informed through verified health authorities (WHO, CDC)',
            'Annual health screening recommended'
        ],
        'urgency': 'LOW',
        'color_code': '#00CC66'
    },
    SemanticKnowledgeEngine.RISK_ADVISORY: {
        'primary': 'Counseling + Vaccine Awareness',
        'actions': [
            'Attend certified COVID-19 vaccine awareness program',
            'Consult healthcare professional to address vaccine concerns',
            'Review peer-reviewed vaccine safety data (WHO, The Lancet)',
            'Community health worker outreach recommended',
            'Psychological counseling if vaccine hesitancy is anxiety-based',
            'Share verified vaccine information within social network'
        ],
        'urgency': 'ADVISORY',
        'color_code': '#FFD700'
    }
}


# Instantiate the knowledge engine (singleton)
KNOWLEDGE_ENGINE = SemanticKnowledgeEngine()


# -----------------------------------------------------------------------
# API ENDPOINTS
# -----------------------------------------------------------------------

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'operational',
        'model_accuracy': f"{MODEL_ACCURACY * 100:.2f}%",
        'modules': [
            'RandomForest COVID-19 Classifier',
            'VADER Sentiment Analyzer',
            'Semantic Rule-Based Knowledge Engine',
            'Treatment Recommendation System'
        ],
        'version': '2.0.0'
    })


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """
    Main analysis endpoint — orchestrates all four modules.

    Request Body (JSON):
      {
        "age": int,                     // Patient age
        "symptoms_score": int,          // Symptom severity (1-10)
        "vaccinated": bool,             // Vaccination status
        "opinion_text": str             // Free-text vaccine opinion
      }

    Response (JSON):
      Full analysis result including ML prediction, sentiment,
      risk inference, reasoning chain, and treatment recommendation.
    """
    try:
        data = request.get_json()

        # --- Input Validation ---
        required_fields = ['age', 'symptoms_score', 'vaccinated', 'opinion_text']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        age = int(data['age'])
        symptoms_score = int(data['symptoms_score'])
        vaccinated_input = data['vaccinated']
        opinion_text = str(data.get('opinion_text', ''))

        # Validate ranges
        if not (1 <= age <= 120):
            return jsonify({'error': 'Age must be between 1 and 120'}), 400
        if not (1 <= symptoms_score <= 10):
            return jsonify({'error': 'Symptoms score must be between 1 and 10'}), 400

        # Normalize vaccinated input (handles bool, string, int)
        if isinstance(vaccinated_input, bool):
            vaccinated = vaccinated_input
        elif isinstance(vaccinated_input, str):
            vaccinated = vaccinated_input.lower() in ['yes', 'true', '1', 'vaccinated']
        else:
            vaccinated = bool(vaccinated_input)

        vaccinated_int = 1 if vaccinated else 0

        # ---------------------------------------------------------------
        # STEP 1: ML-Based COVID-19 Prediction (RandomForest Classifier)
        # ---------------------------------------------------------------
        feature_vector = np.array([[age, symptoms_score, vaccinated_int]])
        covid_prediction_raw = COVID_CLASSIFIER.predict(feature_vector)[0]
        covid_prob = COVID_CLASSIFIER.predict_proba(feature_vector)[0]

        covid_positive = bool(covid_prediction_raw == 1)
        covid_label = "Positive" if covid_positive else "Negative"
        covid_confidence = float(max(covid_prob)) * 100  # confidence of prediction

        # Feature importance (for explainability display)
        feature_importances = {
            'age': round(float(COVID_CLASSIFIER.feature_importances_[0]), 4),
            'symptoms_score': round(float(COVID_CLASSIFIER.feature_importances_[1]), 4),
            'vaccinated': round(float(COVID_CLASSIFIER.feature_importances_[2]), 4)
        }

        # ---------------------------------------------------------------
        # STEP 2: VADER Sentiment Analysis
        # ---------------------------------------------------------------
        sentiment = analyze_sentiment(opinion_text)

        # ---------------------------------------------------------------
        # STEP 3: Semantic Knowledge Engine — Risk Inference
        # ---------------------------------------------------------------
        knowledge_result = KNOWLEDGE_ENGINE.infer_risk(
            covid_positive=covid_positive,
            vaccinated=vaccinated,
            symptoms_score=symptoms_score,
            sentiment_compound=sentiment['compound']
        )

        risk_level = knowledge_result['risk_level']

        # ---------------------------------------------------------------
        # STEP 4: Treatment Recommendation Lookup
        # ---------------------------------------------------------------
        treatment = TREATMENT_KNOWLEDGE_BASE.get(risk_level, TREATMENT_KNOWLEDGE_BASE[SemanticKnowledgeEngine.RISK_LOW])

        # ---------------------------------------------------------------
        # ASSEMBLE FINAL RESPONSE
        # ---------------------------------------------------------------
        response = {
            'status': 'success',
            'input_summary': {
                'age': age,
                'symptoms_score': symptoms_score,
                'vaccinated': vaccinated,
                'opinion_text': opinion_text[:200] + '...' if len(opinion_text) > 200 else opinion_text
            },
            'ml_prediction': {
                'covid_status': covid_label,
                'is_positive': covid_positive,
                'confidence': round(covid_confidence, 2),
                'probability_positive': round(float(covid_prob[1]), 4),
                'probability_negative': round(float(covid_prob[0]), 4),
                'model': 'RandomForest (150 estimators)',
                'model_accuracy': round(MODEL_ACCURACY * 100, 2),
                'feature_importances': feature_importances
            },
            'sentiment_analysis': {
                'compound_score': sentiment['compound'],
                'positive_score': sentiment['pos'],
                'neutral_score': sentiment['neu'],
                'negative_score': sentiment['neg'],
                'label': sentiment['label'],
                'description': sentiment['description']
            },
            'knowledge_inference': {
                'risk_level': risk_level,
                'rule_fired': knowledge_result['rule_fired'],
                'reasoning_chain': knowledge_result['reasoning_chain'],
                'working_memory': knowledge_result['working_memory']
            },
            'treatment_recommendation': {
                'primary_recommendation': treatment['primary'],
                'action_steps': treatment['actions'],
                'urgency_level': treatment['urgency'],
                'color_code': treatment['color_code']
            }
        }

        return jsonify(response), 200

    except ValueError as ve:
        return jsonify({'error': f'Invalid input value: {str(ve)}'}), 400
    except Exception as e:
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500


@app.route('/api/model-info', methods=['GET'])
def model_info():
    """Return model metadata and feature importance for academic display."""
    return jsonify({
        'classifier': 'RandomForestClassifier',
        'n_estimators': 150,
        'max_depth': 8,
        'training_samples': 960,  # 80% of 1200
        'test_samples': 240,
        'accuracy': round(MODEL_ACCURACY * 100, 2),
        'features': ['age', 'symptoms_score', 'vaccinated'],
        'feature_importances': {
            'age': round(float(COVID_CLASSIFIER.feature_importances_[0]), 4),
            'symptoms_score': round(float(COVID_CLASSIFIER.feature_importances_[1]), 4),
            'vaccinated': round(float(COVID_CLASSIFIER.feature_importances_[2]), 4)
        },
        'sentiment_engine': 'VADER (vaderSentiment 3.3.2)',
        'knowledge_engine': 'Forward-Chaining Rule-Based Inference Engine',
        'total_rules': 5,
        'risk_categories': ['High Risk', 'Medium Risk', 'Low Risk', 'Advisory Risk']
    })


# -----------------------------------------------------------------------
# ENTRY POINT
# -----------------------------------------------------------------------
if __name__ == '__main__':
    print("=" * 70)
    print("  Semantic Knowledge Driven COVID-19 Opinion Mining System")
    print("  Backend API Server — Flask v3.0")
    print("=" * 70)
    print(f"  Model Accuracy : {MODEL_ACCURACY*100:.2f}%")
    print(f"  API URL        : http://localhost:5000")
    print(f"  Health Check   : http://localhost:5000/api/health")
    print("=" * 70)
    app.run(debug=True, host='0.0.0.0', port=5000)
