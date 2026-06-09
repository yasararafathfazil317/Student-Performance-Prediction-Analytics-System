from flask import Blueprint, request, jsonify
from database.db import db, Student
from models.predictor import predict_cgpa

student_bp = Blueprint('student_bp', __name__)

@student_bp.route('/', methods=['GET'])
def get_students():
    students = Student.query.all()
    result = []
    for s in students:
        try:
            cgpa, category = predict_cgpa(s.attendance, s.study_hours, s.internal_marks, s.assignment_score)
        except Exception:
            calculated = (s.attendance * 0.03) + (s.study_hours * 0.2) + (s.internal_marks * 0.1) + (s.assignment_score * 0.06)
            cgpa = min(max(calculated, 0.0), 10.0)
            cgpa = round(cgpa, 2)
            category = "Average"
            
        result.append({
            'id': s.id,
            'student_name': s.student_name,
            'roll_no': s.roll_no,
            'department': s.department,
            'attendance': s.attendance,
            'study_hours': s.study_hours,
            'internal_marks': s.internal_marks,
            'assignment_score': s.assignment_score,
            'cgpa': cgpa,
            'performance_category': category
        })
    return jsonify(result), 200

@student_bp.route('/', methods=['POST'])
def add_student():
    data = request.json
    try:
        new_student = Student(
            student_name=data['student_name'],
            roll_no=data['roll_no'],
            department=data['department'],
            attendance=float(data['attendance']),
            study_hours=float(data['study_hours']),
            internal_marks=float(data['internal_marks']),
            assignment_score=float(data['assignment_score'])
        )
        db.session.add(new_student)
        db.session.commit()
        return jsonify({'message': 'Student added successfully', 'id': new_student.id}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@student_bp.route('/<int:id>', methods=['PUT'])
def update_student(id):
    student = Student.query.get_or_404(id)
    data = request.json
    try:
        student.student_name = data.get('student_name', student.student_name)
        student.roll_no = data.get('roll_no', student.roll_no)
        student.department = data.get('department', student.department)
        student.attendance = float(data.get('attendance', student.attendance))
        student.study_hours = float(data.get('study_hours', student.study_hours))
        student.internal_marks = float(data.get('internal_marks', student.internal_marks))
        student.assignment_score = float(data.get('assignment_score', student.assignment_score))
        
        db.session.commit()
        return jsonify({'message': 'Student updated successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@student_bp.route('/<int:id>', methods=['DELETE'])
def delete_student(id):
    student = Student.query.get_or_404(id)
    try:
        db.session.delete(student)
        db.session.commit()
        return jsonify({'message': 'Student deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400
