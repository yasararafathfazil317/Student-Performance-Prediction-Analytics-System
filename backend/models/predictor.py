import os
import joblib
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../saved_models/random_forest.pkl')

# Global variable to cache the loaded model
_model = None

def get_model():
    global _model
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError("Model file not found. Please run train_model.py first.")
        _model = joblib.load(MODEL_PATH)
    return _model

def predict_cgpa(attendance, study_hours, internal_marks, assignment_score):
    model = get_model()
    # Create DataFrame to ensure feature names match if required by sklearn
    input_data = pd.DataFrame([{
        'attendance': attendance,
        'study_hours': study_hours,
        'internal_marks': internal_marks,
        'assignment_score': assignment_score
    }])
    
    prediction = model.predict(input_data)[0]
    prediction = round(prediction, 2)
    
    # Categorize performance
    if prediction >= 8.5:
        category = "Excellent"
    elif prediction >= 7.0:
        category = "Good"
    elif prediction >= 5.0:
        category = "Average"
    else:
        category = "At Risk"
        
    return prediction, category
