import React, { useState, useEffect } from 'react';
import { fetchStudents, addStudent, updateStudent, deleteStudent } from '../services/api';
import { Plus, Edit2, Trash2, X, Search } from 'lucide-react';

const mockStudents = [
  { id: 1, student_name: 'Alice Johnson', roll_no: 'CS001', department: 'Computer Science', attendance: 88, study_hours: 6.5, internal_marks: 24.5, assignment_score: 25 },
  { id: 2, student_name: 'Bob Smith', roll_no: 'CS002', department: 'Computer Science', attendance: 72, study_hours: 3.5, internal_marks: 15.0, assignment_score: 18 },
  { id: 3, student_name: 'Charlie Brown', roll_no: 'EC001', department: 'Electronics', attendance: 95, study_hours: 8.0, internal_marks: 28.0, assignment_score: 29 },
  { id: 4, student_name: 'Diana Prince', roll_no: 'EC002', department: 'Electronics', attendance: 64, study_hours: 2.0, internal_marks: 12.0, assignment_score: 14 }
];

const Students = () => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState({
    student_name: '', roll_no: '', department: '',
    attendance: '', study_hours: '', internal_marks: '', assignment_score: ''
  });

  const loadStudents = () => {
    fetchStudents()
      .then(res => setStudents(res.data))
      .catch(() => {
        console.log("Using mock student data.");
        setStudents(mockStudents);
      });
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      student_name: '', roll_no: '', department: '',
      attendance: '', study_hours: '', internal_marks: '', assignment_score: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm(student);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingStudent) {
      updateStudent(editingStudent.id, form)
        .then(() => {
          loadStudents();
          setIsModalOpen(false);
        })
        .catch(() => {
          // Update in mock local state if offline
          setStudents(students.map(s => s.id === editingStudent.id ? { ...s, ...form } : s));
          setIsModalOpen(false);
        });
    } else {
      addStudent(form)
        .then(() => {
          loadStudents();
          setIsModalOpen(false);
        })
        .catch(() => {
          // Add to mock local state if offline
          const newId = students.length ? Math.max(...students.map(s => s.id)) + 1 : 1;
          setStudents([...students, { ...form, id: newId }]);
          setIsModalOpen(false);
        });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      deleteStudent(id)
        .then(() => loadStudents())
        .catch(() => {
          setStudents(students.filter(s => s.id !== id));
        });
    }
  };

  const filteredStudents = students.filter(s => 
    s.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.roll_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="students-root">
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
        <h2 className="text-2xl font-bold">Student Profiles & Academic Records</h2>
        <button onClick={openAddModal} className="btn btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
          <Plus size={18} /> Add Student
        </button>
      </div>

      <div className="glass-card">
        {/* Search Input */}
        <div style={{position: 'relative', maxWidth: '300px', marginBottom: '1.5rem'}}>
          <input 
            type="text" 
            placeholder="Search students..." 
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{paddingLeft: '2.5rem'}}
          />
          <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--on-surface-variant)'}} />
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="glass-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Department</th>
                <th>Attendance</th>
                <th>Study Hours</th>
                <th>Internal Marks</th>
                <th>Assignment Score</th>
                <th style={{textAlign: 'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map(s => (
                  <tr key={s.id}>
                    <td style={{fontWeight: '500'}}>{s.student_name}</td>
                    <td>{s.roll_no}</td>
                    <td>{s.department}</td>
                    <td style={{color: s.attendance < 75 ? 'var(--error)' : 'inherit', fontWeight: s.attendance < 75 ? '600' : 'normal'}}>
                      {s.attendance}%
                    </td>
                    <td>{s.study_hours} hrs</td>
                    <td>{s.internal_marks}/30</td>
                    <td>{s.assignment_score}/30</td>
                    <td style={{textAlign: 'right'}}>
                      <button onClick={() => openEditModal(s)} className="btn btn-secondary" style={{padding: '6px 10px', marginRight: '8px'}}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="btn btn-secondary" style={{padding: '6px 10px', color: 'var(--error)', borderColor: 'rgba(255, 180, 171, 0.2)'}}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{textAlign: 'center', color: 'var(--on-surface-variant)', padding: '2rem'}}>
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="text-xl">{editingStudent ? 'Edit Student Details' : 'Add New Student'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="close-btn"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Student Name</label>
                <input required type="text" name="student_name" className="form-control" value={form.student_name} onChange={handleChange} />
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                <div className="form-group">
                  <label>Roll Number</label>
                  <input required type="text" name="roll_no" className="form-control" value={form.roll_no} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input required type="text" name="department" className="form-control" value={form.department} onChange={handleChange} />
                </div>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                <div className="form-group">
                  <label>Attendance (%)</label>
                  <input required type="number" step="0.1" name="attendance" className="form-control" value={form.attendance} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Study Hours/Week</label>
                  <input required type="number" step="0.1" name="study_hours" className="form-control" value={form.study_hours} onChange={handleChange} />
                </div>
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
                <div className="form-group">
                  <label>Internal Marks (max 30)</label>
                  <input required type="number" step="0.1" name="internal_marks" className="form-control" value={form.internal_marks} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Assignment Score (max 30)</label>
                  <input required type="number" step="0.1" name="assignment_score" className="form-control" value={form.assignment_score} onChange={handleChange} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>
                {editingStudent ? 'Save Changes' : 'Register Student'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
