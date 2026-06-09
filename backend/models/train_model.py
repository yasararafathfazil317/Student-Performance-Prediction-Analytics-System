import pandas as pd
import numpy as np
import os
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error

DATASET_PATH = os.path.join(os.path.dirname(__file__), '../datasets/students.csv')
MODEL_PATH = os.path.join(os.path.dirname(__file__), '../saved_models/random_forest.pkl')

def generate_synthetic_data(num_samples=500):
    print("Generating synthetic data...")
    np.random.seed(42)
    attendance = np.random.uniform(50, 100, num_samples)
    study_hours = np.random.uniform(1, 10, num_samples)
    internal_marks = np.random.uniform(10, 30, num_samples)
    assignment_score = np.random.uniform(10, 30, num_samples)
    
    # Simple linear combination with some noise to represent CGPA
    # Assume max possible values give ~10 CGPA
    # attendance: max 100 -> weight 0.03 (max 3.0)
    # study_hours: max 10 -> weight 0.2 (max 2.0)
    # internal_marks: max 30 -> weight 0.1 (max 3.0)
    # assignment_score: max 30 -> weight 0.06 (max 2.0)
    cgpa = (attendance * 0.03) + (study_hours * 0.2) + (internal_marks * 0.1) + (assignment_score * 0.06) + np.random.normal(0, 0.2, num_samples)
    cgpa = np.clip(cgpa, 0, 10)
    
    df = pd.DataFrame({
        'attendance': attendance,
        'study_hours': study_hours,
        'internal_marks': internal_marks,
        'assignment_score': assignment_score,
        'cgpa': cgpa
    })
    
    os.makedirs(os.path.dirname(DATASET_PATH), exist_ok=True)
    df.to_csv(DATASET_PATH, index=False)
    print(f"Saved dataset to {DATASET_PATH}")
    return df

def train_model_with_records(student_list=None):
    if not os.path.exists(DATASET_PATH):
        df = generate_synthetic_data()
    else:
        df = pd.read_csv(DATASET_PATH)
        
    if student_list:
        db_records = []
        for s in student_list:
            att = float(s['attendance'])
            sh = float(s['study_hours'])
            im = float(s['internal_marks'])
            as_score = float(s['assignment_score'])
            cgpa = (att * 0.03) + (sh * 0.2) + (im * 0.1) + (as_score * 0.06)
            cgpa = min(max(cgpa, 0.0), 10.0)
            
            db_records.append({
                'attendance': att,
                'study_hours': sh,
                'internal_marks': im,
                'assignment_score': as_score,
                'cgpa': cgpa
            })
        
        db_df = pd.DataFrame(db_records)
        # Replicate db_df 15 times so the Random Forest model places high importance on actual database records
        db_df_replicated = pd.concat([db_df] * 15, ignore_index=True)
        df = pd.concat([df, db_df_replicated], ignore_index=True)
        
        # Save updated CSV
        df.to_csv(DATASET_PATH, index=False)
        print(f"Combined dataset updated. Total rows: {len(df)}")
        
    X = df[['attendance', 'study_hours', 'internal_marks', 'assignment_score']]
    y = df['cgpa']
    
    print("Training Random Forest Regressor...")
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")
    
    # Invalidate cached model in predictor
    try:
        import models.predictor as predictor
        predictor._model = None
    except Exception as e:
        print("Could not invalidate predictor cache:", e)

def train():
    train_model_with_records()

if __name__ == "__main__":
    train()

