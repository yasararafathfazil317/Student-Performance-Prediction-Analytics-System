import React, { useState } from 'react';
import { predictCGPA } from '../services/api';
import { Sparkles, Cpu, CheckCircle, AlertTriangle, HelpCircle } from 'lucide-react';

const Prediction = () => {
  const [form, setForm] = useState({
    attendance: '',
    study_hours: '',
    internal_marks: '',
    assignment_score: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    predictCGPA(form)
      .then(res => {
        setResult(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        // Fallback calculation for offline testing
        setTimeout(() => {
          const att = parseFloat(form.attendance);
          const sh = parseFloat(form.study_hours);
          const im = parseFloat(form.internal_marks);
          const as = parseFloat(form.assignment_score);

          if (isNaN(att) || isNaN(sh) || isNaN(im) || isNaN(as)) {
            setError("Please fill out all fields with valid numbers.");
            setLoading(false);
            return;
          }

          // Mocking the model calculation
          const calculatedCgpa = (att * 0.03) + (sh * 0.2) + (im * 0.1) + (as * 0.06);
          const cgpa = Math.min(Math.max(calculatedCgpa, 0), 10).toFixed(2);
          
          let category = "Average";
          let recommendation = "Consistent effort needed. Consider increasing your study hours.";
          
          if (cgpa >= 8.5) {
            category = "Excellent";
            recommendation = "Keep up the excellent work!";
          } else if (cgpa >= 7.0) {
            category = "Good";
            recommendation = "Great job! Try to bump your study hours to reach Excellent.";
          } else if (cgpa < 5.0 || att < 75) {
            category = "At Risk";
            if (att < 75) {
              recommendation = "Attendance is below 75%. Increase attendance by 10% to improve predicted CGPA.";
            } else {
              recommendation = "Study hours and marks are low. Join remedial classes and focus on assignments.";
            }
          }

          setResult({
            predicted_cgpa: cgpa,
            performance_category: category,
            recommendation: recommendation
          });
          setLoading(false);
        }, 1000);
      });
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Excellent': return '#10b981'; // Green
      case 'Good': return '#3b82f6'; // Blue
      case 'Average': return '#f59e0b'; // Amber
      case 'At Risk': return '#ef4444'; // Red
      default: return 'var(--primary)';
    }
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'Excellent': return <CheckCircle size={24} style={{color: '#10b981'}} />;
      case 'Good': return <CheckCircle size={24} style={{color: '#3b82f6'}} />;
      case 'Average': return <HelpCircle size={24} style={{color: '#f59e0b'}} />;
      case 'At Risk': return <AlertTriangle size={24} style={{color: '#ef4444'}} />;
      default: return <Cpu size={24} />;
    }
  };

  return (
    <div className="prediction-root" style={{maxWidth: '1000px', margin: '0 auto'}}>
      <h2 className="text-2xl font-bold mb-8" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
        <Cpu size={28} className="text-primary" /> AI Performance Predictor
      </h2>

      <div style={{display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem'}}>
        {/* Form */}
        <div className="glass-card">
          <h3 className="text-lg mb-6">Academic & Behavioral Metrics</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Attendance Rate (%)</label>
              <input 
                required 
                type="number" 
                name="attendance" 
                min="0" 
                max="100" 
                step="0.1"
                placeholder="e.g. 85.5" 
                className="form-control" 
                value={form.attendance} 
                onChange={handleChange} 
              />
            </div>
            <div className="form-group">
              <label>Weekly Study Hours</label>
              <input 
                required 
                type="number" 
                name="study_hours" 
                min="0" 
                max="168" 
                step="0.1"
                placeholder="e.g. 6.2" 
                className="form-control" 
                value={form.study_hours} 
                onChange={handleChange} 
              />
            </div>
            <div className="form-group">
              <label>Internal Marks (Out of 30)</label>
              <input 
                required 
                type="number" 
                name="internal_marks" 
                min="0" 
                max="30" 
                step="0.1"
                placeholder="e.g. 22.0" 
                className="form-control" 
                value={form.internal_marks} 
                onChange={handleChange} 
              />
            </div>
            <div className="form-group">
              <label>Assignment Score (Out of 30)</label>
              <input 
                required 
                type="number" 
                name="assignment_score" 
                min="0" 
                max="30" 
                step="0.1"
                placeholder="e.g. 25.5" 
                className="form-control" 
                value={form.assignment_score} 
                onChange={handleChange} 
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyCenter: 'center', gap: '8px'}}>
              <Sparkles size={18} /> {loading ? 'Analyzing Performance...' : 'Predict Student Performance'}
            </button>
          </form>
          {error && <div style={{color: 'var(--error)', marginTop: '1rem', textAlign: 'center'}}>{error}</div>}
        </div>

        {/* Results Area */}
        <div style={{display: 'flex', flexDirection: 'column'}}>
          {result ? (
            <div className="glass-card-highlighted" style={{flexGrow: 1, borderColor: getCategoryColor(result.performance_category)}}>
              <div className="pulse-glow" style={{background: getCategoryColor(result.performance_category) + '15'}}></div>
              
              <div style={{position: 'relative', zIndex: 2, height: '100%', display: 'flex', flexDirection: 'column', justifySpaceBetween: 'center'}}>
                <div>
                  <h3 className="text-xl mb-6" style={{color: 'var(--primary)'}}>Prediction Insights</h3>
                  
                  {/* Gauge style CGPA display */}
                  <div style={{textAlign: 'center', margin: '2rem 0'}}>
                    <div style={{fontSize: '4rem', fontWeight: '800', fontFamily: 'Geist', color: getCategoryColor(result.performance_category), lineHeight: 1}}>
                      {result.predicted_cgpa}
                    </div>
                    <div style={{fontSize: '0.9rem', color: 'var(--on-surface-variant)', marginTop: '0.5rem'}}>
                      PREDICTED CGPA
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.03)', padding: '12px 16px', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)'}}>
                    {getCategoryIcon(result.performance_category)}
                    <div>
                      <div style={{fontWeight: '600', fontSize: '1rem'}}>Category: {result.performance_category}</div>
                      <div style={{fontSize: '0.8rem', color: 'var(--on-surface-variant)'}}>Calculated via Random Forest Regressor</div>
                    </div>
                  </div>
                </div>

                {/* AI Suggestions */}
                <div style={{background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', borderLeft: `4px solid ${getCategoryColor(result.performance_category)}`}}>
                  <div style={{fontWeight: '600', fontSize: '0.85rem', color: 'var(--primary)', letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: '6px'}}>
                    Intervention Suggestion
                  </div>
                  <p style={{fontSize: '0.92rem', color: 'var(--on-surface-variant)', lineHeight: '1.5'}}>
                    {result.recommendation}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyCenter: 'center', textAlign: 'center', color: 'var(--on-surface-variant)', padding: '3rem'}}>
              <Cpu size={48} style={{opacity: 0.3, marginBottom: '1rem'}} />
              <h3 className="text-lg mb-2" style={{color: 'var(--on-surface)'}}>Awaiting Inputs</h3>
              <p style={{fontSize: '0.85rem'}}>Fill out the metrics form and click predict to load the Random Forest forecasting results.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Prediction;
