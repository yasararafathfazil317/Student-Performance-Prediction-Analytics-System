import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

from flask import Flask
from flask_cors import CORS
from database.db import init_db
from routes.student_routes import student_bp
from routes.prediction_routes import prediction_bp
import os

app = Flask(__name__)
CORS(app)

# Initialize the database
init_db(app)

# Register blueprints
app.register_blueprint(student_bp, url_prefix='/students')
app.register_blueprint(prediction_bp, url_prefix='/predict')

@app.route('/', methods=['GET'])
def welcome():
    return {
        "message": "Welcome to the Lumina Insight Student CGPA Predictor Backend API!",
        "status": "healthy",
        "endpoints": {
            "students": "/students",
            "predict": "/predict",
            "health": "/health"
        }
    }, 200

@app.route('/health', methods=['GET'])
def health_check():
    return {"status": "healthy"}, 200

if __name__ == '__main__':
    # Make sure datasets and saved_models directories exist
    os.makedirs(os.path.join(os.path.dirname(__file__), 'datasets'), exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), 'saved_models'), exist_ok=True)
    app.run(host='0.0.0.0', debug=True, port=5000, use_reloader=False)
