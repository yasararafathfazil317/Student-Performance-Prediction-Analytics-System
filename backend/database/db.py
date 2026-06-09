from flask_sqlalchemy import SQLAlchemy
import os

db = SQLAlchemy()

def init_db(app):
    # Default to SQLite if MySQL credentials aren't provided in the environment
    # Update this with your actual MySQL credentials or use the .env file!
    # Format: mysql+pymysql://username:password@localhost/dbname
    db_uri = os.environ.get('SQLALCHEMY_DATABASE_URI', 'sqlite:///students.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = db_uri
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    db.init_app(app)
    
    with app.app_context():
        db.create_all()

# Models
class Student(db.Model):
    __tablename__ = 'students'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    student_name = db.Column(db.String(100), nullable=False)
    roll_no = db.Column(db.String(50), unique=True, nullable=False)
    department = db.Column(db.String(50), nullable=False)
    attendance = db.Column(db.Float, nullable=False)
    study_hours = db.Column(db.Float, nullable=False)
    internal_marks = db.Column(db.Float, nullable=False)
    assignment_score = db.Column(db.Float, nullable=False)

class Prediction(db.Model):
    __tablename__ = 'predictions'
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=True)
    predicted_cgpa = db.Column(db.Float, nullable=False)
    performance_category = db.Column(db.String(50), nullable=False)
    prediction_date = db.Column(db.DateTime, default=db.func.current_timestamp())
