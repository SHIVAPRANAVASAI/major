"""
=============================================================================
Ontology Service — OWL-based Semantic Reasoning for Vaccine Tweet Analysis
=============================================================================
Integrates with:  covid_vaccine_ontology.owx  (OWLX / OWL Functional Syntax)
Reasoner:         owlready2  sync_reasoner_pellet / sync_reasoner (HermiT)

Ontology IRI:
  http://www.semanticweb.org/rames/ontologies/2026/2/untitled-ontology-2

Key classes used:
  Tweet, Vaccine, SideEffect, Sentiment,
  PositiveSentiment, NegativeSentiment, NeutralSentiment, User

SWRL Rule (S1 — already encoded in the OWL file):
  Tweet(?t) ∧ hasSideEffect(?t, ?s) → NegativeSentiment(?t)
=============================================================================
"""

import os
import re
import logging
from datetime import datetime

# -------------------------------------------------------------------
# owlready2 import – guarded so the rest of the app can still boot
# if the library is missing (shows a clear error instead of crashing)
# -------------------------------------------------------------------
try:
    from owlready2 import (
        get_ontology, sync_reasoner_pellet, sync_reasoner,
        default_world, destroy_entity
    )
    OWLREADY2_AVAILABLE = True
except ImportError:
    OWLREADY2_AVAILABLE = False
    logging.warning("[OntologyService] owlready2 not installed. "
                    "Run: pip install owlready2")

# -------------------------------------------------------------------
# Paths
# -------------------------------------------------------------------
_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
OWL_FILE_PATH = os.path.join(_BACKEND_DIR, "covid_vaccine_ontology.owx")

# Ontology namespace IRI (matches the base IRI in the .owx file)
ONTO_IRI = "http://www.semanticweb.org/rames/ontologies/2026/2/untitled-ontology-2/"

# -------------------------------------------------------------------
# NLP Entity Extraction — lightweight keyword matching
# -------------------------------------------------------------------
VACCINE_KEYWORDS = {
    "covaxin":    "Covaxin",
    "covishield": "Covishield",
    "pfizer":     "Pfizer",
    "moderna":    "Moderna",
    "sputnik":    "Sputnik",
    "johnson":    "Johnson",
}

SIDE_EFFECT_KEYWORDS = {
    "fever":        "Fever",
    "headache":     "Headache",
    "fatigue":      "Fatigue",
    "nausea":       "Nausea",
    "chills":       "Chills",
    "pain":         "Pain",
    "soreness":     "Soreness",
    "dizziness":    "Dizziness",
    "rash":         "Rash",
    "swelling":     "Swelling",
    "vomiting":     "Vomiting",
    "weakness":     "Weakness",
    "allergy":      "Allergy",
    "allergic":     "Allergy",
    "anaphylaxis":  "Anaphylaxis",
    "myocarditis":  "Myocarditis",
    "clotting":     "Clotting",
    "blood clot":   "BloodClot",
}


def extract_nlp_entities(text: str) -> dict:
    """
    Lightweight NLP: detect vaccine names and side-effect keywords.

    Returns:
        {
          "vaccine":       str | None,   e.g. "Covishield"
          "side_effects":  list[str],    e.g. ["Fever", "Headache"]
        }
    """
    lower = text.lower()

    vaccine = None
    for kw, canonical in VACCINE_KEYWORDS.items():
        if kw in lower:
            vaccine = canonical
            break

    side_effects = []
    for kw, canonical in SIDE_EFFECT_KEYWORDS.items():
        if kw in lower and canonical not in side_effects:
            side_effects.append(canonical)

    return {"vaccine": vaccine, "side_effects": side_effects}


# -------------------------------------------------------------------
# Core Ontology Functions
# -------------------------------------------------------------------

def load_ontology():
    """
    Load the OWL ontology from disk using owlready2.

    The file path is resolved relative to this module's directory so it works
    regardless of the current working directory when Flask is started.

    Returns:
        onto  — owlready2 Ontology object
        None  — if owlready2 is not available or loading fails
    """
    if not OWLREADY2_AVAILABLE:
        return None

    try:
        # Windows workaround: owlready2's standard file loader strips a leading slash
        # from file:///C:/ causing OSError 22. Passing fileobj directly avoids this.
        onto = get_ontology(ONTO_IRI)
        with open(OWL_FILE_PATH, "rb") as f:
            onto.load(fileobj=f, format="owx")
            
        logging.info(f"[OntologyService] Loaded ontology from {OWL_FILE_PATH}")
        return onto
    except Exception as e:
        logging.error(f"[OntologyService] Failed to load ontology: {e}")
        return None


def _get_or_create_individual(onto, cls_name: str, ind_name: str):
    """
    Retrieve an existing named individual or create a new one.
    Works with the ontology's namespace.
    """
    with onto:
        cls = onto.search_one(iri=f"*#{cls_name}")
        if cls is None:
            raise ValueError(f"Class '{cls_name}' not found in ontology.")
        ind = onto.search_one(iri=f"*#{ind_name}")
        if ind is None:
            ind = cls(ind_name)
        return ind


def create_tweet_individual(onto, tweet_text: str,
                             vaccine: str | None,
                             side_effects: list[str]) -> object:
    """
    Dynamically instantiate a new Tweet individual in the ontology.

    Steps:
      1. Generate a unique name (Tweet_<timestamp_ms>)
      2. Set tweetText data property
      3. Link mentionsVaccine if vaccine detected
      4. Link hasSideEffect for each detected side-effect individual
      5. Link postedBy → User1 (default test user)

    Returns the created individual (owlready2 Thing).
    """
    if onto is None:
        return None

    ts = datetime.utcnow().strftime("%Y%m%d%H%M%S%f")
    ind_name = f"Tweet_{ts}"

    with onto:
        # --- Fetch required classes and properties ---
        TweetClass       = onto.search_one(iri="*#Tweet")
        tweetText_prop   = onto.search_one(iri="*#tweetText")
        mentionsVaccine  = onto.search_one(iri="*#mentionsVaccine")
        hasSideEffect    = onto.search_one(iri="*#hasSideEffect")
        postedBy         = onto.search_one(iri="*#postedBy")
        UserClass        = onto.search_one(iri="*#User")
        VaccineClass     = onto.search_one(iri="*#Vaccine")
        SideEffectClass  = onto.search_one(iri="*#SideEffect")

        # --- Create the Tweet individual ---
        tweet_ind = TweetClass(ind_name)

        # --- Data property: tweetText ---
        if tweetText_prop is not None:
            tweetText_prop[tweet_ind].append(tweet_text)

        # --- Default user ---
        user_ind = onto.search_one(iri="*#User1")
        if user_ind is None and UserClass is not None:
            user_ind = UserClass("User1")
        if user_ind is not None and postedBy is not None:
            postedBy[tweet_ind].append(user_ind)

        # --- mentionsVaccine ---
        if vaccine and VaccineClass is not None and mentionsVaccine is not None:
            vax_ind = onto.search_one(iri=f"*#{vaccine}")
            if vax_ind is None:
                vax_ind = VaccineClass(vaccine)
            mentionsVaccine[tweet_ind].append(vax_ind)

        # --- hasSideEffect ---
        if side_effects and SideEffectClass is not None and hasSideEffect is not None:
            for se_name in side_effects:
                se_ind = onto.search_one(iri=f"*#{se_name}")
                if se_ind is None:
                    se_ind = SideEffectClass(se_name)
                hasSideEffect[tweet_ind].append(se_ind)

    logging.info(f"[OntologyService] Created individual '{ind_name}' "
                 f"| vaccine={vaccine} | side_effects={side_effects}")
    return tweet_ind


def run_reasoner(onto) -> bool:
    """
    Execute the owlready2 reasoner to materialise inferences.

    Tries Pellet first (supports SWRL), falls back to HermiT.

    Returns True on success, False on failure.
    """
    if onto is None:
        return False

    try:
        with onto:
            sync_reasoner_pellet(infer_property_values=True,
                                  infer_data_property_values=False)
        logging.info("[OntologyService] Pellet reasoner completed.")
        return True
    except Exception as pellet_err:
        logging.warning(f"[OntologyService] Pellet failed ({pellet_err}), "
                        "trying HermiT …")
        try:
            with onto:
                sync_reasoner(infer_property_values=True)
            logging.info("[OntologyService] HermiT reasoner completed.")
            return True
        except Exception as hermit_err:
            logging.error(f"[OntologyService] HermiT also failed: {hermit_err}")
            return False


def get_inferred_sentiment(onto, tweet_ind) -> dict:
    """
    Inspect the inferred classes of the Tweet individual to determine sentiment.

    Priority: NegativeSentiment > PositiveSentiment > NeutralSentiment

    Returns:
        {
          "semanticSentiment": str,       -- "NegativeSentiment" | "PositiveSentiment" | "NeutralSentiment"
          "inferredClasses":   list[str], -- all inferred class names
          "reasonerUsed":      str,
        }
    """
    if onto is None or tweet_ind is None:
        return {
            "semanticSentiment": "NeutralSentiment",
            "inferredClasses": [],
            "reasonerUsed": "none",
        }

    # Collect all inferred + asserted classes
    inferred = []
    try:
        for cls in tweet_ind.is_a:
            name = getattr(cls, "name", None) or str(cls)
            if name and name not in inferred:
                inferred.append(name)
        # Also check INDIRECT classes via type()
        for cls in type(tweet_ind).mro():
            name = getattr(cls, "name", None)
            if name and name not in inferred:
                inferred.append(name)
    except Exception as e:
        logging.warning(f"[OntologyService] Class inspection warning: {e}")

    # Determine semantic sentiment
    if "NegativeSentiment" in inferred:
        sentiment = "NegativeSentiment"
    elif "PositiveSentiment" in inferred:
        sentiment = "PositiveSentiment"
    else:
        sentiment = "NeutralSentiment"

    return {
        "semanticSentiment": sentiment,
        "inferredClasses": inferred,
        "reasonerUsed": "Pellet/HermiT via owlready2",
    }


def save_ontology(onto) -> bool:
    """
    Persist the (mutated) ontology back to disk.
    Defaults to RDF/XML which owlready2 writes reliably.

    Returns True on success.
    """
    if onto is None:
        return False
    try:
        onto.save(file=OWL_FILE_PATH)
        logging.info(f"[OntologyService] Ontology saved → {OWL_FILE_PATH}")
        return True
    except Exception as e:
        logging.error(f"[OntologyService] Save failed: {e}")
        return False


# -------------------------------------------------------------------
# High-level convenience function used by the Flask endpoint
# -------------------------------------------------------------------

def analyze_tweet_with_ontology(tweet_text: str) -> dict:
    """
    End-to-end pipeline:
      1. Extract NLP entities (vaccine, side-effects)
      2. Load ontology
      3. Create Tweet individual
      4. Run reasoner
      5. Read inferred sentiment
      6. Save updated ontology
      7. Return structured result dict

    This function handles all exceptions internally and always returns a dict.
    """
    # Step 1 — NLP extraction
    entities = extract_nlp_entities(tweet_text)
    vaccine      = entities["vaccine"]
    side_effects = entities["side_effects"]

    # Fallback if owlready2 not available
    if not OWLREADY2_AVAILABLE:
        # Rule-based fallback mirroring the SWRL rule
        if side_effects:
            sentiment = "NegativeSentiment"
        elif vaccine:
            sentiment = "PositiveSentiment"
        else:
            sentiment = "NeutralSentiment"
        return {
            "tweet":             tweet_text,
            "vaccine":           vaccine or "Unknown",
            "sideEffect":        side_effects,
            "semanticSentiment": sentiment,
            "inferredClasses":   [sentiment],
            "ontologyEnabled":   False,
            "note":              "owlready2 not installed — used rule-based fallback",
        }

    # Step 2 — Load ontology
    onto = load_ontology()

    # Step 3 — Create individual
    tweet_ind = create_tweet_individual(onto, tweet_text, vaccine, side_effects)

    # Step 4 — Run reasoner
    reasoner_ok = run_reasoner(onto)

    # Step 5 — Get inferred sentiment
    sentiment_result = get_inferred_sentiment(onto, tweet_ind)

    # If reasoner failed (e.g. Java missing), apply manual SWRL fallback
    if not reasoner_ok:
        if side_effects: # SWRL rule: Tweet + hasSideEffect -> NegativeSentiment
            sentiment_result["semanticSentiment"] = "NegativeSentiment"
        elif vaccine:
            sentiment_result["semanticSentiment"] = "PositiveSentiment"
        else:
            sentiment_result["semanticSentiment"] = "NeutralSentiment"
        sentiment_result["reasonerUsed"] += " (FAILED - Manual SWRL Fallback applied)"

    # Step 6 — Save  (cumulative knowledge growth)
    save_ontology(onto)

    # Step 7 — Return
    return {
        "tweet":             tweet_text,
        "vaccine":           vaccine or "Unknown",
        "sideEffect":        side_effects,
        "semanticSentiment": sentiment_result["semanticSentiment"],
        "inferredClasses":   sentiment_result["inferredClasses"],
        "ontologyEnabled":   True,
        "reasonerSuccess":   reasoner_ok,
        "reasonerUsed":      sentiment_result["reasonerUsed"],
    }
