import axios from 'axios';

const API = axios.create({
  baseURL: `http://${window.location.hostname}:5000`,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchStudents = () => API.get('/students/');
export const addStudent = (studentData) => API.post('/students/', studentData);
export const updateStudent = (id, studentData) => API.put(`/students/${id}`, studentData);
export const deleteStudent = (id) => API.delete(`/students/${id}`);
export const predictCGPA = (predictionData) => API.post('/predict/', predictionData);
export const generateCohortIntervention = (data) => API.post('/predict/intervention', data);
export const chatWithAI = (message) => API.post('/predict/chat', { message });
export const retrainModel = () => API.post('/predict/retrain');

export default API;
