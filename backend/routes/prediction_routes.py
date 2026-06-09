from flask import Blueprint, request, jsonify
import json
from database.db import db, Prediction, Student
from models.predictor import predict_cgpa
from models.gemini_advisor import generate_academic_recommendation, generate_cohort_intervention, answer_chat_question
from models.train_model import train_model_with_records

prediction_bp = Blueprint('prediction_bp', __name__)

@prediction_bp.route('/', methods=['POST'])
def predict():
    data = request.json
    try:
        attendance = float(data['attendance'])
        study_hours = float(data['study_hours'])
        internal_marks = float(data['internal_marks'])
        assignment_score = float(data['assignment_score'])
        student_id = data.get('student_id')
        
        cgpa, category = predict_cgpa(attendance, study_hours, internal_marks, assignment_score)
        
        # Save prediction
        prediction_record = Prediction(
            student_id=student_id,
            predicted_cgpa=cgpa,
            performance_category=category
        )
        db.session.add(prediction_record)
        db.session.commit()
        
        # Generate personalized AI recommendation
        recommendation = generate_academic_recommendation(
            attendance, study_hours, internal_marks, assignment_score, cgpa, category
        )
        
        return jsonify({
            'predicted_cgpa': cgpa,
            'performance_category': category,
            'recommendation': recommendation
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@prediction_bp.route('/intervention', methods=['POST'])
def cohort_intervention():
    data = request.json
    try:
        description = data.get('description', 'A cluster of 15 students in Advanced Calculus are showing a sudden drop in engagement.')
        intervention_plan = generate_cohort_intervention(description)
        return jsonify({
            'intervention_plan': intervention_plan
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@prediction_bp.route('/chat', methods=['POST'])
def chat():
    data = request.json
    try:
        user_message = data.get('message')
        if not user_message:
            return jsonify({'error': 'Message is required'}), 400
            
        students = Student.query.all()
        student_list = []
        for s in students:
            try:
                cgpa, category = predict_cgpa(s.attendance, s.study_hours, s.internal_marks, s.assignment_score)
            except Exception:
                calculated = (s.attendance * 0.03) + (s.study_hours * 0.2) + (s.internal_marks * 0.1) + (s.assignment_score * 0.06)
                cgpa = min(max(calculated, 0.0), 10.0)
                cgpa = round(cgpa, 2)
                category = "Average"
            student_list.append({
                'student_name': s.student_name,
                'roll_no': s.roll_no,
                'department': s.department,
                'attendance_percent': s.attendance,
                'weekly_study_hours': s.study_hours,
                'internal_marks_out_of_30': s.internal_marks,
                'assignment_score_out_of_30': s.assignment_score,
                'predicted_cgpa': cgpa,
                'performance_category': category
            })
            
        student_data_str = json.dumps(student_list, indent=2)
        reply = answer_chat_question(user_message, student_data_str)
        return jsonify({'reply': reply}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@prediction_bp.route('/retrain', methods=['POST'])
def retrain():
    try:
        students = Student.query.all()
        student_list = [{
            'attendance': s.attendance,
            'study_hours': s.study_hours,
            'internal_marks': s.internal_marks,
            'assignment_score': s.assignment_score
        } for s in students]
        
        train_model_with_records(student_list)
        return jsonify({'message': 'Model retrained successfully on database records!'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 400

