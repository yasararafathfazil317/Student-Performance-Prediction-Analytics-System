import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, AlertTriangle, Info, ArrowUp, Users, TrendingUp, ShieldAlert, Award, Send, RefreshCw } from 'lucide-react';
import { fetchStudents, chatWithAI, retrainModel } from '../services/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    avgCgpa: 0,
    highRisk: 0,
    accuracy: 94.8
  });
  const [studentsData, setStudentsData] = useState([]);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'Hello! I am Lumina Insight. Ask me anything about the student academic records and predictions.' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [retrainMsg, setRetrainMsg] = useState('');
  
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, chatLoading]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const userMsg = { role: 'user', text: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setChatLoading(true);

    chatWithAI(userInput)
      .then(res => {
        setChatMessages(prev => [...prev, { role: 'assistant', text: res.data.reply }]);
        setChatLoading(false);
      })
      .catch(err => {
        console.error(err);
        setChatMessages(prev => [...prev, { role: 'assistant', text: 'This information is not in the student records data.' }]);
        setChatLoading(false);
      });
  };

  const handleRetrain = () => {
    setRetraining(true);
    setRetrainMsg('Initiating model training...');
    retrainModel()
      .then(res => {
        setRetrainMsg('Model retrained successfully!');
        setRetraining(false);
        setTimeout(() => setRetrainMsg(''), 4000);
      })
      .catch(err => {
        setRetrainMsg('Error retraining model.');
        setRetraining(false);
        setTimeout(() => setRetrainMsg(''), 4000);
      });
  };

  useEffect(() => {
    fetchStudents()
      .then(res => {
        if (res.data && res.data.length > 0) {
          setStudentsData(res.data);
          const count = res.data.length;
          const sum = res.data.reduce((acc, curr) => acc + (curr.cgpa || 0), 0);
          const avg = sum / count;
          const riskCount = res.data.filter(s => s.attendance < 75).length;
          setStats({
            totalStudents: count,
            avgCgpa: Number(avg.toFixed(2)),
            highRisk: riskCount,
            accuracy: 94.8
          });
        } else {
          setStats({
            totalStudents: 0,
            avgCgpa: 0,
            highRisk: 0,
            accuracy: 94.8
          });
        }
      })
      .catch(err => {
        console.log("Backend offline, using mock stats.");
        setStats({
          totalStudents: 4,
          avgCgpa: 7.7,
          highRisk: 1,
          accuracy: 94.8
        });
      });
  }, []);

  const chartData = {
    labels: studentsData.length > 0 
      ? studentsData.map(s => s.student_name) 
      : ['Week 1', 'Week 4', 'Week 8', 'Midterms', 'Endterms'],
    datasets: [
      {
        label: studentsData.length > 0 ? 'Predicted CGPA' : 'Cohort Average CGPA',
        data: studentsData.length > 0 
          ? studentsData.map(s => s.cgpa || 3.42) 
          : [3.1, 3.25, 3.4, 3.38, 3.42],
        fill: true,
        borderColor: '#4cd7f6',
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(76, 215, 246, 0.3)');
          gradient.addColorStop(1, 'rgba(76, 215, 246, 0)');
          return gradient;
        },
        tension: 0.4,
        pointBackgroundColor: '#0b1326',
        pointBorderColor: '#4cd7f6',
        pointHoverRadius: 6,
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#171f33',
        titleFont: { family: 'Geist' },
        bodyFont: { family: 'Inter' },
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)'
        },
        ticks: {
          color: '#c3c6d7',
          font: { family: 'Geist' }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#c3c6d7',
          font: { family: 'Geist' }
        }
      }
    }
  };

  return (
    <div className="dashboard-root">
      {/* Summary Cards */}
      <div className="stats-grid">
        {/* Card 1 */}
        <div className="glass-card">
          <div className="stat-header">
            <span>Total Students</span>
            <Users size={20} className="text-primary" />
          </div>
          <div className="stat-value">{stats.totalStudents}</div>
          <div className="stat-sub">Enrolled this semester</div>
        </div>

        {/* Card 2 */}
        <div className="glass-card">
          <div className="stat-header">
            <span>Average CGPA</span>
            <TrendingUp size={20} className="text-secondary" />
          </div>
          <div className="stat-value">{stats.avgCgpa}</div>
          <div className="stat-sub" style={{color: 'var(--secondary)'}}>
            <ArrowUp size={14} style={{display: 'inline', marginRight: '2px'}} /> +0.05 vs last cohort
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-card risk-card">
          <div className="stat-header">
            <span>High Risk Students</span>
            <ShieldAlert size={20} className="text-error" />
          </div>
          <div className="stat-value" style={{color: 'var(--error)'}}>{stats.highRisk}</div>
          <div className="stat-sub" style={{color: 'rgba(255, 180, 171, 0.7)'}}>Requires immediate attention</div>
        </div>

        {/* Card 4 */}
        <div className="glass-card" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div>
            <div className="stat-header">Prediction Accuracy</div>
            <div className="stat-value" style={{color: 'var(--secondary)', fontSize: '1.75rem', marginTop: '0.5rem'}}>High Confidence</div>
          </div>
          <div style={{position: 'relative', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width="60" height="60" viewBox="0 0 36 36" style={{transform: 'rotate(-90deg)'}}>
              <path className="text-surface-container-high" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3"></path>
              <path className="text-primary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--primary)" strokeDasharray={`${stats.accuracy}, 100`} strokeLinecap="round" strokeWidth="3"></path>
            </svg>
            <div style={{position: 'absolute', fontSize: '11px', fontWeight: 'bold', fontFamily: 'Geist', color: 'var(--primary)'}}>{stats.accuracy}%</div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="dashboard-layout">
        {/* Cohort Performance Trend */}
        <div className="glass-card" style={{minHeight: '380px', display: 'flex', flexDirection: 'column'}}>
          <h2 className="text-xl mb-6">Cohort Performance Trend</h2>
          <div style={{flexGrow: 1, position: 'relative', height: '280px'}}>
            <Line data={chartData} options={chartOptions} />
          </div>
        </div>

        {/* Side Widgets */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          {/* AI Advisor Chat Box */}
          <div className="glass-card-highlighted" style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
            <div className="pulse-glow"></div>
            <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', color: 'var(--primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} />
                  <h3 style={{ fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>AI Advisor Chat</h3>
                </div>
                <button 
                  onClick={handleRetrain} 
                  disabled={retraining}
                  className="btn btn-secondary"
                  style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', borderColor: 'rgba(255,255,255,0.08)' }}
                  title="Retrain predictive model on current student records"
                >
                  <RefreshCw size={12} className={retraining ? 'spin' : ''} />
                  {retraining ? 'Training...' : 'Retrain AI'}
                </button>
              </div>

              {retrainMsg && (
                <div style={{ fontSize: '0.75rem', color: 'var(--secondary)', background: 'rgba(255,255,255,0.02)', padding: '4px 8px', borderRadius: '4px', marginBottom: '0.5rem', borderLeft: '2px solid var(--secondary)' }}>
                  {retrainMsg}
                </div>
              )}

              {/* Chat Messages Log */}
              <div 
                style={{ 
                  flexGrow: 1, 
                  overflowY: 'auto', 
                  marginBottom: '0.75rem', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px',
                  paddingRight: '4px'
                }}
              >
                {chatMessages.map((msg, index) => (
                  <div 
                    key={index} 
                    style={{ 
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      background: msg.role === 'user' ? 'rgba(76, 215, 246, 0.15)' : 'rgba(255,255,255,0.04)',
                      color: msg.role === 'user' ? '#4cd7f6' : 'var(--on-surface)',
                      border: msg.role === 'user' ? '1px solid rgba(76, 215, 246, 0.2)' : '1px solid rgba(255,255,255,0.05)',
                      padding: '8px 12px', 
                      borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      maxWidth: '85%',
                      fontSize: '0.85rem',
                      lineHeight: '1.4',
                      wordBreak: 'break-word'
                    }}
                  >
                    {msg.text}
                  </div>
                ))}
                {chatLoading && (
                  <div 
                    style={{ 
                      alignSelf: 'flex-start',
                      background: 'rgba(255,255,255,0.02)',
                      padding: '8px 12px', 
                      borderRadius: '12px 12px 12px 2px',
                      fontSize: '0.85rem',
                      color: 'var(--on-surface-variant)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <div className="dot-flashing"></div>
                    Thinking...
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Form */}
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <input 
                  type="text" 
                  value={userInput} 
                  onChange={(e) => setUserInput(e.target.value)} 
                  placeholder="Ask about students' records..." 
                  className="form-control"
                  style={{ flexGrow: 1, fontSize: '0.85rem', height: '36px', padding: '0 12px', background: 'rgba(0,0,0,0.2)' }}
                  disabled={chatLoading}
                />
                <button 
                  type="submit" 
                  disabled={chatLoading || !userInput.trim()} 
                  className="btn btn-primary"
                  style={{ width: '36px', height: '36px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          </div>

          {/* Recent Flags */}
          <div className="glass-card">
            <h3 className="text-lg mb-4">Recent Flags</h3>
            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
              <div style={{display: 'flex', gap: '12px', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px'}}>
                <div style={{background: 'rgba(255, 180, 171, 0.1)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0, marginTop: '2px', color: 'var(--error)'}}>
                  <ShieldAlert size={16} style={{margin: 'auto'}} />
                </div>
                <div>
                  <div style={{fontWeight: '600', fontSize: '0.9rem'}}>Attendance Drop</div>
                  <div style={{fontSize: '0.8rem', color: 'var(--on-surface-variant)', marginTop: '2px'}}>CS101 Group B missed 3 consecutive lectures.</div>
                </div>
              </div>

              <div style={{display: 'flex', gap: '12px', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px'}}>
                <div style={{background: 'rgba(76, 215, 246, 0.1)', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', flexShrink: 0, marginTop: '2px', color: 'var(--secondary)'}}>
                  <Award size={16} style={{margin: 'auto'}} />
                </div>
                <div>
                  <div style={{fontWeight: '600', fontSize: '0.9rem'}}>Model Retrained</div>
                  <div style={{fontSize: '0.8rem', color: 'var(--on-surface-variant)', marginTop: '2px'}}>Predictive model updated with Fall midterm data.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
