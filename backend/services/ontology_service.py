import os
import time
from owlready2 import get_ontology, default_world, sync_reasoner_pellet

# Path to the actual OWL file
OWL_FILE = os.path.join(os.path.dirname(__file__), "..", "covid_vaccine_ontology.owx")
# Ensure we use an absolute file URI for owlready2 on Windows
OWL_URI = "file:///" + OWL_FILE.replace("\\", "/")

def get_base_iri(onto_obj):
    # Depending on owlready2 version/OS, base_iri might include a hash or not.
    base = onto_obj.base_iri
    if not base.endswith('#'):
        base += '#'
    return base

class OntologyService:
    def __init__(self):
        print(f"Loading ontology from {OWL_URI}...")
        try:
            # We must load via fileobj on windows if direct path fails, but let's try direct first.
            self.onto = get_ontology(OWL_URI).load()
            self.base_iri = get_base_iri(self.onto)
            print(f"Ontology loaded successfully. Base IRI: {self.base_iri}")
        except Exception as e:
            print(f"Failed to load ontology directly. Trying fileobj... Error: {e}")
            self.onto = get_ontology("http://www.semanticweb.org/rames/ontologies/2026/2/untitled-ontology-2")
            with open(OWL_FILE, "rb") as f:
                self.onto.load(fileobj=f)
            self.base_iri = get_base_iri(self.onto)

    def analyze(self, text: str) -> dict:
        """
        The main public method mapping from NLP-style dictionary output, but powered by Ontology Semantic Reasoning.
        """
        lower_text = text.lower()
        
        # 1. basic extraction (we still need to find keywords to map to the ontology)
        detected_vaccine_name = None
        for vax in ["covaxin", "covishield", "pfizer"]:
            if vax in lower_text:
                detected_vaccine_name = vax.capitalize()
                break
                
        detected_side_effects = []
        for effect in ["fever", "headache", "pain", "tired", "weakness"]:
            if effect in lower_text:
                detected_side_effects.append(effect.capitalize())
        
        # 2. Map to Ontology Individuals
        # Let's create a dynamic tweet individual
        tweet_id = f"Tweet_{int(time.time()*100)}"
        
        # We need the classes
        TweetClass = getattr(self.onto, "Tweet", None)
        VaccineClass = getattr(self.onto, "Vaccine", None)
        SideEffectClass = getattr(self.onto, "SideEffect", None)
        
        # if classes not found, fallback safely:
        if not TweetClass:
            return {
                "vaccine": detected_vaccine_name or "unknown",
                "sideEffect": detected_side_effects,
                "sentiment": "neutral",
                "semanticReady": False,
                "error": "Ontology missing core classes"
            }
            
        new_tweet = TweetClass(tweet_id)
        new_tweet.tweetText = [text]
        
        # Link Vaccine
        if detected_vaccine_name:
            vax_ind = getattr(self.onto, detected_vaccine_name, None)
            if not vax_ind:
                vax_ind = VaccineClass(detected_vaccine_name)
            new_tweet.mentionsVaccine = [vax_ind]
            
        # Link Side Effects
        for effect_name in detected_side_effects:
            effect_ind = getattr(self.onto, effect_name, None)
            if not effect_ind:
                effect_ind = SideEffectClass(effect_name)
            new_tweet.hasSideEffect.append(effect_ind)
            
        # 3. Apply SWRL / Pellet Reasoning
        # The ontology has a SWRL rule: Tweet(?t) ∧ hasSideEffect(?t, ?s) → NegativeSentiment(?t)
        
        try:
            # Sync reasoner to run rules
            sync_reasoner_pellet(infer_property_values=True, infer_data_property_values=True)
            
            # 4. Check inferred classes
            inferred_classes = [cls.name for cls in new_tweet.INDIRECT_is_a]
            
            sentiment = "neutral"
            if "NegativeSentiment" in inferred_classes:
                sentiment = "negative"
            elif "PositiveSentiment" in inferred_classes:
                sentiment = "positive"
                
            # If no side effect but we have positive words (fallback standard rules wrapped into ontology mapping)
            if sentiment == "neutral" and not detected_side_effects:
                positive_words = ["safe", "good", "protected", "happy"]
                if any(word in lower_text for word in positive_words):
                    sentiment = "positive"
                    # We could also assert this back into the ontology if we wanted
                    PositiveClass = getattr(self.onto, "PositiveSentiment", None)
                    if PositiveClass:
                        new_tweet.is_a.append(PositiveClass)
                        
        except Exception as e:
            print(f"Reasoner error: {e}")
            # Fallback manual check if reasoner fails (Java not found, etc)
            sentiment = "negative" if detected_side_effects else "neutral"

        # 5. Clean up ontology to prevent memory leak and file bloat
        # In a real heavy prod environment, we would save to a graph DB. Here we just return the result.
        # We destroy the individual so the file doesn't grow infinitely on every POST
        import owlready2
        owlready2.destroy_entity(new_tweet)
        
        return {
            "vaccine": detected_vaccine_name.lower() if detected_vaccine_name else "unknown",
            "sideEffect": [e.lower() for e in detected_side_effects],
            "sentiment": sentiment,
            "semanticReady": True
        }

# Global singleton instance 
_ontology_service = None

def process_with_ontology(text: str) -> dict:
    global _ontology_service
    if not _ontology_service:
        _ontology_service = OntologyService()
        
    return _ontology_service.analyze(text)
