import requests

tests = [
    {'name': '>>> HIGH RISK (R1)', 'payload': {'age': 68, 'symptoms_score': 9, 'vaccinated': False, 'opinion_text': 'I refuse vaccines completely.'}},
    {'name': '>>> MEDIUM RISK (R2)', 'payload': {'age': 45, 'symptoms_score': 6, 'vaccinated': True, 'opinion_text': 'I got vaccinated and feel somewhat protected.'}},
    {'name': '>>> LOW RISK (R5)', 'payload': {'age': 28, 'symptoms_score': 2, 'vaccinated': True, 'opinion_text': 'Vaccines are amazing! I love them and support vaccination.'}},
    {'name': '>>> ADVISORY RISK (R4)', 'payload': {'age': 32, 'symptoms_score': 2, 'vaccinated': False, 'opinion_text': 'These experimental vaccines are terrible and dangerous. I strongly oppose them.'}},
]

for t in tests:
    r = requests.post('http://localhost:5000/api/analyze', json=t['payload'])
    d = r.json()
    print(t['name'])
    ml = d['ml_prediction']
    sa = d['sentiment_analysis']
    ki = d['knowledge_inference']
    tr = d['treatment_recommendation']
    print('  COVID:     ' + ml['covid_status'] + ' (' + str(ml['confidence']) + '% confidence)')
    print('  Sentiment: ' + sa['label'] + ' (compound=' + str(sa['compound_score']) + ')')
    print('  Risk:      ' + ki['risk_level'] + ' [' + ki['rule_fired'] + ']')
    print('  Treatment: ' + tr['primary_recommendation'])
    print()
