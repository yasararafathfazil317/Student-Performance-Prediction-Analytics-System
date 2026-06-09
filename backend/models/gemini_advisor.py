import os
import json
import urllib.request
from urllib.error import HTTPError

def load_env():
    # Helper to parse .env file manually
    env_path = os.path.join(os.path.dirname(__file__), '../.env')
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, val = line.split('=', 1)
                    os.environ[key.strip()] = val.strip()

load_env()

def call_gemini(prompt):
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        print("Gemini API Key missing in environment.")
        return None
        
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = {
        "contents": [{
            "parts": [{
                "text": prompt
            }]
        }]
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            text = res_data['candidates'][0]['content']['parts'][0]['text']
            return text.strip()
    except HTTPError as e:
        print(f"Gemini API Http Error: {e.code} - {e.read().decode('utf-8')}")
        return None
    except Exception as e:
        print(f"Gemini API Error: {str(e)}")
        return None

def generate_academic_recommendation(attendance, study_hours, internal_marks, assignment_score, predicted_cgpa, category):
    prompt = (
        f"You are an AI Academic Advisor for the Student Performance Prediction System.\n"
        f"The student has the following academic metrics:\n"
        f"- Attendance Rate: {attendance}%\n"
        f"- Study Hours/Week: {study_hours} hours\n"
        f"- Internal Marks: {internal_marks}/30\n"
        f"- Assignment Score: {assignment_score}/30\n"
        f"- Predicted CGPA: {predicted_cgpa}/10\n"
        f"- Performance Risk Level: {category}\n\n"
        f"Please write a highly customized, actionable and encouraging recommendation plan (exactly 2-3 sentences) "
        f"advising the student on what specifically to improve (e.g. increase study hours, attend remedial classes, etc.)."
    )
    
    advice = call_gemini(prompt)
    if not advice:
        # Fallback to local rule-based recommendations if Gemini fails
        if category == "At Risk":
            if attendance < 75:
                return "Attendance is below 75%. Increase attendance by 10% to improve predicted CGPA."
            if study_hours < 4:
                return "Study hours are critically low. Try to study at least 5 hours a week."
            return "Focus on improving your internal marks and assignments."
        elif category == "Average":
            return "Consistent effort needed. Consider increasing your study hours."
        else:
            return "Keep up the excellent work!"
            
    return advice

def generate_cohort_intervention(cohort_description):
    prompt = (
        f"You are an AI Academic Director.\n"
        f"Analyze this cohort alert: '{cohort_description}'\n\n"
        f"Generate a brief, actionable academic intervention program (max 4 sentences) detailing the exact steps "
        f"professors and advisors should take to help these students."
    )
    plan = call_gemini(prompt)
    if not plan:
        return "Establish mandatory weekly tutorials, set up peer-mentoring groups, and schedule one-on-one progress review meetings with the course instructor."
    return plan

def answer_chat_question(user_question, student_data):
    prompt = (
        "You are Lumina Insight, an AI assistant built to analyze the current student academic records database.\n"
        "Here is the current database of student records:\n"
        f"{student_data}\n\n"
        "Instructions:\n"
        "1. Answer the user's questions about these students, their metrics, or stats (e.g. who has the highest study hours, what is the average attendance, which department has the most students, etc.).\n"
        "2. Be concise, professional, and direct. Keep your answer under 3 sentences.\n"
        "3. CRITICAL: If the user asks about anything not related to the student records (e.g., general knowledge, coding, writing, other subjects, history, or questions that cannot be answered using the provided student data), you must respond exactly with: 'This information is not in the student records data.' Do not answer unrelated questions under any circumstances."
    )
    
    full_prompt = f"{prompt}\n\nUser Question: {user_question}\nAI Answer:"
    answer = call_gemini(full_prompt)
    if not answer:
        return "This information is not in the student records data."
    return answer

