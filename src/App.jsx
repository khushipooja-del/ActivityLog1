import React, { useState, useEffect } from 'react';
import { 
  BarChart2, 
  ListTodo, 
  CircleDashed, 
  CheckCircle,
  Activity,
  Filter,
  Users,
  PlusCircle,
  Layers,
  X,
  Lock,
  Mail,
  User as UserIcon,
  Edit3,
  Save,
  FileText,
  Info,
  Sun,
  Moon,
  Calendar,
  CheckSquare,
  MessageSquare,
  ClipboardList,
  Trash2,
  Archive
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent === 0) return null;

  return (
    <text 
      x={x} 
      y={y} 
      fill="#ffffff" 
      textAnchor="middle" 
      dominantBaseline="central" 
      fontSize="14" 
      fontWeight="bold" 
      style={{ textShadow: '0 0 8px rgba(0,0,0,0.9)' }}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// Default hardcoded categories (fallback)
const DEFAULT_CATEGORIES = [
  { name: 'GCP Infra Setup', color: 'var(--clr-cyan)' },
  { name: 'Cybersecurity Compliances', color: 'var(--clr-pink)' },
  { name: 'Development Activities', color: 'var(--clr-purple)' },
  { name: 'QA/QC', color: 'var(--clr-green)' },
  { name: 'Documentation', color: 'var(--clr-amber)' },
  { name: 'Requirement Analysis', color: 'var(--clr-indigo)' },
];


const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const [year, month, day] = dateString.split('-');
    // Reconstruct manually to avoid timezone shifts from standard Date parsing
    if (!year || !month || !day || year.length !== 4) return dateString;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month) - 1]} ${parseInt(day)}, ${year}`;
  } catch (e) {
    return dateString;
  }
};

const App = () => {
  const [isHovered, setIsHovered] = useState(null);
  const [activities, setActivities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  
  // Auth States
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('currentUser')) || null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Detailed View & Edit States
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Filter States
  const [filterStatus, setFilterStatus] = useState('All Statuses');
  const [filterAssignee, setFilterAssignee] = useState('All Assignees');
  const [filterPriority, setFilterPriority] = useState('All Priorities');
  const [filterDate, setFilterDate] = useState('');

  // Undo deletion state
  const [lastDeletedActivity, setLastDeletedActivity] = useState(null);
  const [showUndoNotification, setShowUndoNotification] = useState(false);
  const [lastDeletedActivityId, setLastDeletedActivityId] = useState(null);

  // Deleted activities state
  const [deletedActivities, setDeletedActivities] = useState([]);
  const [showDeletedActivities, setShowDeletedActivities] = useState(false);

  // Meeting Tracker States
  const [meetings, setMeetings] = useState([]);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [meetingForm, setMeetingForm] = useState({ agendaItem: '', date: '', attendees: '', status: 'Not Started', outcome: '' });
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showMeetingDetail, setShowMeetingDetail] = useState(false);

  // Category States
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', color: 'var(--clr-cyan)' });

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
           (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Apply Theme to Body
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    assignee: '',
    deadline: '',
    status: 'To-Do',
    category: DEFAULT_CATEGORIES[0].name,
    priority: 'Medium',
    subtask: '',
    remarks: ''
  });

  // Fetch activities from Backend
  useEffect(() => {
    if (currentUser) {
      fetchActivities();
      fetchMeetings();
      fetchCategories();
    }
  }, [currentUser]);

  const fetchActivities = async () => {
    try {
      const response = await fetch('http://localhost:5005/api/activities');
      const data = await response.json();
      setActivities(data);
    } catch (err) { console.error("Error fetching activities:", err); }
  };

  const fetchMeetings = async () => {
    try {
      const response = await fetch('http://localhost:5005/api/meetings');
      const data = await response.json();
      setMeetings(data);
    } catch (err) { console.error("Error fetching meetings:", err); }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://localhost:5005/api/categories');
      const data = await response.json();
      // Merge defaults with custom DB categories
      if (data && data.length > 0) {
        setCategories([...DEFAULT_CATEGORIES, ...data]);
      }
    } catch (err) { console.error("Error fetching categories:", err); }
  };

  const fetchDeletedActivities = async () => {
    try {
      const response = await fetch('http://localhost:5005/api/activities/deleted/all');
      const data = await response.json();
      setDeletedActivities(data);
    } catch (err) { console.error("Error fetching deleted activities:", err); }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const color = categories.find(c => c.name === formData.category)?.color || '#ffffff';
    
    try {
      const response = await fetch('http://localhost:5005/api/activities', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...formData, color, userId: currentUser._id })
      });
      
      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to add activity');
      }

      setActivities([responseData, ...activities]);
      setShowModal(false);
      setFormData({
        title: '',
        assignee: '',
        deadline: '',
        status: 'To-Do',
        category: DEFAULT_CATEGORIES[0].name,
        subtask: '',
        remarks: ''
      });
    } catch (err) {
      console.error("Error adding activity:", err);
      alert("Failed to save the activity: " + err.message);
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    const color = categories.find(c => c.name === editFormData.category)?.color || '#ffffff';
    
    // Clean payload to only include fields we want to update
    const updatePayload = {
      title: editFormData.title,
      assignee: editFormData.assignee,
      deadline: editFormData.deadline,
      status: editFormData.status,
      category: editFormData.category,
      subtask: editFormData.subtask,
      remarks: editFormData.remarks,
      color
    };

    try {
      const response = await fetch(`http://localhost:5005/api/activities/${selectedActivity._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatePayload)
      });
      
      const updatedData = await response.json();
      
      if (!response.ok) {
        throw new Error(updatedData.message || 'Failed to update activity');
      }

      setActivities(activities.map(a => a._id === updatedData._id ? updatedData : a));
      setSelectedActivity(updatedData);
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating activity:", err);
      alert("Failed to save updates: " + err.message);
    }
  };

  const openDetailModal = (activity) => {
    setSelectedActivity(activity);
    setEditFormData({ ...activity });
    setIsEditing(false);
    setShowDetailModal(true);
  };

  const handleDeleteActivity = async () => {
    if (!window.confirm('Are you sure you want to delete this activity? You can undo this action.')) {
      return;
    }

    try {
      const deletedActivityId = selectedActivity._id;
      
      const response = await fetch(`http://localhost:5005/api/activities/${deletedActivityId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to delete activity');
      }

      // Store the deleted activity for undo
      setLastDeletedActivity(responseData.activity);
      setLastDeletedActivityId(deletedActivityId);
      setShowUndoNotification(true);

      setActivities(activities.filter(a => a._id !== selectedActivity._id));
      setShowDetailModal(false);
      setSelectedActivity(null);

      // Fetch deleted activities and show the modal automatically
      try {
        const deletedResponse = await fetch('http://localhost:5005/api/activities/deleted/all');
        if (deletedResponse.ok) {
          const deletedData = await deletedResponse.json();
          setDeletedActivities(deletedData);
          
          // Show the deleted activities modal
          setTimeout(() => {
            setShowDeletedActivities(true);
          }, 500);
        }
      } catch (fetchErr) {
        console.error("Error fetching deleted activities:", fetchErr);
      }

      // Auto-hide undo notification after 5 seconds
      setTimeout(() => setShowUndoNotification(false), 5000);
    } catch (err) {
      console.error("Error deleting activity:", err);
      alert("Failed to delete the activity: " + err.message);
    }
  };

  const handleUndoDelete = async () => {
    if (!lastDeletedActivity) return;

    try {
      const response = await fetch(`http://localhost:5005/api/activities/${lastDeletedActivity._id}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to restore activity');
      }

      // Add the restored activity back to the list
      setActivities([responseData.activity, ...activities]);
      setShowUndoNotification(false);
      setLastDeletedActivity(null);
    } catch (err) {
      console.error("Error restoring activity:", err);
      alert("Failed to restore the activity: " + err.message);
    }
  };

  const handleRestoreFromDeletedView = async (activity) => {
    try {
      const response = await fetch(`http://localhost:5005/api/activities/${activity._id}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to restore activity');
      }

      setActivities([responseData.activity, ...activities]);
      setDeletedActivities(deletedActivities.filter(a => a._id !== activity._id));
      setLastDeletedActivityId(null);
      alert('Activity restored successfully!');
    } catch (err) {
      console.error("Error restoring activity:", err);
      alert("Failed to restore the activity: " + err.message);
    }
  };

  const handlePermanentDelete = async (activityId) => {
    if (!window.confirm('Are you sure you want to permanently delete this activity from the database? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5005/api/activities/${activityId}/permanent`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to permanently delete activity');
      }

      setDeletedActivities(deletedActivities.filter(a => a._id !== activityId));
      setLastDeletedActivityId(null);
      alert('Activity permanently deleted from database!');
    } catch (err) {
      console.error("Error permanently deleting activity:", err);
      alert("Failed to permanently delete the activity: " + err.message);
    }
  };

  // Handle Authentication submit
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const response = await fetch(`http://localhost:5005${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Authentication failed');
      
      setCurrentUser(data);
      localStorage.setItem('currentUser', JSON.stringify(data));
      setShowAuthModal(false);
      setAuthForm({ username: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setActivities([]);
    setMeetings([]);
  };

  // Meeting Handlers
  const handleMeetingSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5005/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...meetingForm, userId: currentUser._id })
      });
      if (response.ok) {
        const newMeeting = await response.json();
        setMeetings([newMeeting, ...meetings]);
        setShowMeetingModal(false);
        setMeetingForm({ agendaItem: '', date: '', attendees: '', status: 'Not Started', outcome: '' });
      }
    } catch (err) { console.error("Error creating meeting:", err); }
  };

  // Category Handlers
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5005/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...categoryForm, userId: currentUser._id })
      });
      if (response.ok) {
        const newCat = await response.json();
        setCategories([...categories, newCat]);
        setShowCategoryModal(false);
        setCategoryForm({ name: '', color: 'var(--clr-cyan)' });
      }
    } catch (err) { console.error("Error creating category:", err); }
  };

  // Derive filtered activities
  const filteredActivities = activities.filter(act => {
    const matchStatus = filterStatus === 'All Statuses' || act.status === filterStatus;
    const matchAssignee = filterAssignee === 'All Assignees' || act.assignee === filterAssignee;
    const matchPriority = filterPriority === 'All Priorities' || act.priority === filterPriority;
    const matchDate = !filterDate || act.deadline === filterDate;
    return matchStatus && matchAssignee && matchPriority && matchDate;
  });

  const uniqueAssignees = ['All Assignees', ...new Set(activities.map(a => a.assignee))];

  // Derive Stats from data
  const todoCount = filteredActivities.filter(a => a.status === 'To-Do').length;
  const inProgressCount = filteredActivities.filter(a => a.status === 'In Progress').length;
  const completedCount = filteredActivities.filter(a => a.status === 'Completed').length;
  
  const stats = [
    { title: 'Total Activities', value: filteredActivities.length, icon: <BarChart2 size={24} className="icon-spin" />, cardClass: 'card-cyan', color: 'var(--clr-cyan)' },
    { title: 'To-Do', value: todoCount, icon: <ListTodo size={24} />, cardClass: 'card-pink', color: 'var(--clr-pink)' },
    { title: 'In Progress', value: inProgressCount, icon: <CircleDashed size={24} className="icon-spin" />, cardClass: 'card-purple', color: 'var(--clr-purple)' },
    { title: 'Completed', value: completedCount, icon: <CheckCircle size={24} />, cardClass: 'card-green', color: 'var(--clr-green)' },
  ];

  // Derive Chart Data
  const chartData = categories.map(cat => {
    const count = filteredActivities.filter(a => a.category === cat.name).length;
    return { name: cat.name, value: count, color: cat.color };
  }).filter(c => c.value > 0);

  // Fallback empty state for chart
  const renderChartData = chartData.length > 0 ? chartData : [{ name: 'No Data', value: 1, color: '#333' }];

  // Derive Bar Chart Data (Progress by Assignee)
  const assigneeStatusData = uniqueAssignees
    .filter(a => a !== 'All Assignees')
    .map(name => {
      const tasks = filteredActivities.filter(act => act.assignee === name);
      return {
        name,
        'To-Do': tasks.filter(t => t.status === 'To-Do').length,
        'In Progress': tasks.filter(t => t.status === 'In Progress').length,
        'Completed': tasks.filter(t => t.status === 'Completed').length,
      };
    });


  return (
    <div className="dashboard-container">
      {/* Undo Notification */}
      {showUndoNotification && lastDeletedActivity && (
        <div style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          background: 'linear-gradient(135deg, #1e293b, #0f172a)',
          color: '#fff',
          padding: '1.5rem 2rem',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
          border: '1px solid #06b6d4',
          animation: 'slideIn 0.3s ease-out'
        }}>
          <div>
            <p style={{ margin: 0, fontWeight: 'bold', marginBottom: '0.3rem' }}>Activity Deleted</p>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1' }}>"{lastDeletedActivity.title}"</p>
          </div>
          <button 
            onClick={handleUndoDelete}
            style={{
              background: 'var(--clr-cyan)',
              color: '#0f172a',
              border: 'none',
              padding: '0.6rem 1.2rem',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#06d4d4';
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'var(--clr-cyan)';
              e.target.style.transform = 'scale(1)';
            }}
          >
            Undo
          </button>
        </div>
      )}

      {/* Header */}
      <header className="header">
        <h1 className="logo-text">Activity Monitor</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button 
            className="theme-toggle-btn" 
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <span className="welcome-text">Welcome, {currentUser.username}</span>
              <button className="login-btn" onClick={handleLogout} style={{ background: 'transparent', border: '2px solid #f43f5e', color: '#f43f5e', fontWeight: '800' }}>
                Logout
              </button>
            </div>
          ) : (
            <button className="login-btn" onClick={() => { setShowAuthModal(true); setAuthForm({ username: '', email: '', password: '' }); setAuthError(''); setAuthMode('login'); }}>
              Login / Sign Up
            </button>
          )}
        </div>
      </header>

      {!currentUser ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '75vh', color: '#64748b', textAlign: 'center', width: '100%' }}>
          <Lock size={100} color="#6366f1" style={{ marginBottom: '2.5rem' }} />
          <h2 style={{ color: '#0f172a', fontSize: '3.5rem', marginBottom: '1.5rem', fontWeight: '800' }}>Activity Monitor Dashboard</h2>
          <p style={{ fontSize: '1.4rem', marginBottom: '4rem', maxWidth: '700px', lineHeight: '1.6' }}>The ultimate tool for tracking team performance across GCP, Security, and Development workflows. Login to access your full-screen metrics.</p>
          <button 
            className="login-btn" 
            onClick={() => { setShowAuthModal(true); setAuthForm({ username: '', email: '', password: '' }); setAuthError(''); setAuthMode('login'); }} 
            style={{ padding: '1.5rem 5rem', fontSize: '1.5rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: '#fff', boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.4)', borderRadius: '16px' }}
          >
            Enter Workspace
          </button>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="stats-grid">
            {stats.map((stat, idx) => (
              <div 
                key={idx} 
                className={`stat-card ${stat.cardClass}`}
                onMouseEnter={() => setIsHovered(idx)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <div className="stat-header">
                  <span>{stat.title}</span>
                  <span style={{ color: stat.color }}>{stat.icon}</span>
                </div>
                <div className="stat-value" style={{ textShadow: isHovered === idx ? `0 0 20px ${stat.color}` : 'none', transition: 'all 0.3s' }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group">
              <Filter size={20} color="var(--clr-cyan)" />
              <label>Filter Activities:</label>
            </div>
            <div className="filter-group">
              <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="All Statuses">All Statuses</option>
                <option value="To-Do">To-Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="filter-group">
              <Users size={20} color="var(--clr-amber)" />
              <select className="filter-select" value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}>
                {uniqueAssignees.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <ClipboardList size={20} color="var(--clr-purple)" />
              <select className="filter-select" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                <option value="All Priorities">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div className="filter-group">
              <Calendar size={20} color="var(--clr-pink)" />
              <input 
                type="date" 
                className="filter-select" 
                style={{ colorScheme: isDarkMode ? 'dark' : 'light' }}
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>
            <button className="filter-btn" onClick={() => { setFilterStatus('All Statuses'); setFilterAssignee('All Assignees'); setFilterPriority('All Priorities'); setFilterDate(''); }}>Reset Filters</button>
          </div>

          {/* Quick Actions Row */}
          <div className="quick-actions-row">
            <button className="quick-action-btn card-cyan" onClick={() => setShowCategoryModal(true)}>
              <Layers size={22} color="var(--clr-purple)" />
              <span>Add Category</span>
            </button>
            <button className="quick-action-btn card-pink" onClick={() => setShowModal(true)}>
              <PlusCircle size={22} color="var(--clr-pink)" />
              <span>Create Activity</span>
            </button>
            <button className="quick-action-btn" onClick={() => { fetchDeletedActivities(); setShowDeletedActivities(true); }} style={{ background: 'linear-gradient(135deg, #fcd34d, #fbbf24)' }}>
              <Archive size={22} color="#78350f" />
              <span>View Deleted</span>
            </button>
          </div>

          {/* Chart Section */}
          <div className="chart-section">
            <div className="chart-card">
              <h2 className="chart-title hover-glow" style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                <Activity size={26} color="var(--clr-cyan)" />
                Distribution by Category
              </h2>
              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={renderChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={130}
                      paddingAngle={1}
                      dataKey="value"
                      stroke="none"
                      labelLine={false}
                      label={chartData.length > 0 ? renderCustomizedLabel : false}
                    >
                      {renderChartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.color} 
                          style={{ outline: 'none' }}
                        />
                      ))}
                    </Pie>
                    {chartData.length > 0 && (
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#ffedd5', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(249, 115, 22, 0.1)' }}
                        itemStyle={{ color: '#431407', fontWeight: 'bold' }}
                      />
                    )}
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      wrapperStyle={{ paddingTop: '20px' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Team Progress Section - Now inside the grid */}
            <div className="chart-card">
              <h2 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Users size={26} color="var(--clr-indigo)" />
                Workload & Progress
              </h2>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={assigneeStatusData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    barSize={30}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                      contentStyle={{ 
                        backgroundColor: 'var(--modal-bg)', 
                        borderColor: 'var(--clr-indigo)', 
                        borderRadius: '12px',
                        color: 'var(--text-main)',
                        boxShadow: 'var(--elevated-shadow)',
                        fontSize: '12px'
                      }}
                    />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar dataKey="To-Do" stackId="a" fill="var(--clr-pink)" />
                    <Bar dataKey="In Progress" stackId="a" fill="var(--clr-purple)" />
                    <Bar dataKey="Completed" stackId="a" fill="var(--clr-green)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            {/* Recent Activities Panel */}
            <div className="chart-card">
              <h2 className="chart-title" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                Recent Activities
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {filteredActivities.length === 0 ? (
                  <p style={{ color: '#8b949e' }}>No activities found. Try adjusting filters or add one!</p>
                ) : (
                  filteredActivities.map((act) => (
                    <div 
                      key={act._id} 
                      onClick={() => openDetailModal(act)}
                      className="recent-activity-item clickable-card" 
                      style={{ 
                        background: `rgba(${parseInt(act.color.slice(1,3), 16)}, ${parseInt(act.color.slice(3,5), 16)}, ${parseInt(act.color.slice(5,7), 16)}, 0.05)`, 
                        borderLeft: `4px solid ${act.color}`,
                        cursor: 'pointer'
                      }}
                    >
                      <div>
                        <strong style={{ color: act.color, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{width: 8, height: 8, borderRadius: '50%', background: act.color, boxShadow: `0 0 10px ${act.color}`}}></div>
                          {act.title}
                        </strong>
                        <p style={{ fontSize: '0.85rem', color: '#8b949e', marginTop: '0.4rem' }}>
                          Assigned to {act.assignee} • Deadline: {formatDate(act.deadline)} • Category: {act.category} <br/><span style={{opacity: 0.7}}>Recorded by: {act.createdBy?.username || 'Unknown'}</span>
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <span style={{ fontSize: '0.85rem', color: act.color, fontWeight: '600' }}>{act.status}</span>
                        <span className={`priority-tag priority-${(act.priority || 'medium').toLowerCase()}`} style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem' }}>{act.priority || 'Medium'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Weekly Meeting Tracker Section */}
          <div className="meeting-tracker-section" style={{ marginTop: '3rem' }}>
            <div className="section-header" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <ClipboardList size={42} color="var(--clr-purple)" />
                <h1 className="logo-text" style={{ fontSize: '2.5rem' }}>Weekly Meeting Tracker</h1>
              </div>
              <button className="login-btn" onClick={() => setShowMeetingModal(true)} style={{ background: 'var(--clr-purple)', color: 'white', border: 'none' }}>
                <PlusCircle size={20} style={{ marginRight: '8px' }} />
                Add Meeting Agenda
              </button>
            </div>

            {/* Meeting Summary Bar (Excel Inspired) */}
            <div className="meeting-summary-bar">
              <div className="summary-box total">
                <span className="label">TOTAL</span>
                <span className="value">{meetings.length}</span>
              </div>
              <div className="summary-box not-started">
                <span className="label">NOT STARTED</span>
                <span className="value">{meetings.filter(m => m.status === 'Not Started').length}</span>
              </div>
              <div className="summary-box in-progress">
                <span className="label">IN PROGRESS</span>
                <span className="value">{meetings.filter(m => m.status === 'In Progress').length}</span>
              </div>
              <div className="summary-box completed">
                <span className="label">COMPLETED</span>
                <span className="value">{meetings.filter(m => m.status === 'Completed').length}</span>
              </div>
              <div className="summary-box blocked">
                <span className="label">BLOCKED</span>
                <span className="value">{meetings.filter(m => m.status === 'Blocked').length}</span>
              </div>
              <div className="summary-box on-hold">
                <span className="label">ON HOLD</span>
                <span className="value">{meetings.filter(m => m.status === 'On Hold').length}</span>
              </div>
            </div>

            {/* Meeting Agenda Table */}
            <div className="chart-card" style={{ padding: '0', overflow: 'hidden' }}>
              <table className="meeting-table">
                <thead>
                  <tr>
                    <th style={{ width: '50px' }}>#</th>
                    <th>Meeting / Agenda Item</th>
                    <th style={{ width: '140px' }}>Date</th>
                    <th>Attendees</th>
                    <th style={{ width: '130px' }}>Status</th>
                    <th>What Happened / Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {meetings.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No meetings recorded for this week.</td>
                    </tr>
                  ) : (
                    meetings.map((m, idx) => (
                      <tr key={m._id} className="meeting-row" onClick={() => { setSelectedMeeting(m); setShowMeetingDetail(true); }}>
                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{meetings.length - idx}</td>
                        <td style={{ fontWeight: '600' }}>{m.agendaItem}</td>
                        <td>{formatDate(m.date)}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{m.attendees}</td>
                        <td>
                          <span className={`status-pill ${m.status.toLowerCase().replace(' ', '-')}`}>
                            {m.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.95rem', fontStyle: 'italic' }}>{m.outcome || 'No outcome recorded...'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Modals... (omitted standard Activity modals) */}
      
      {/* Add Meeting Modal */}
      {showMeetingModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="close-modal-btn" onClick={() => setShowMeetingModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}><X /></button>
            <div className="modal-header">
              <h2 className="modal-title"><PlusCircle color="var(--clr-purple)" /> New Meeting Agenda</h2>
            </div>
            <form className="modal-form" onSubmit={handleMeetingSubmit}>
              <div className="form-group">
                <label>Meeting / Agenda Item</label>
                <input required value={meetingForm.agendaItem} onChange={(e) => setMeetingForm({...meetingForm, agendaItem: e.target.value})} placeholder="Describe the meeting topic..." />
              </div>
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Date</label>
                  <input type="date" required value={meetingForm.date} onChange={(e) => setMeetingForm({...meetingForm, date: e.target.value})} />
                </div>
                <div className="form-group flex-1">
                  <label>Initial Status</label>
                  <select value={meetingForm.status} onChange={(e) => setMeetingForm({...meetingForm, status: e.target.value})}>
                    <option>Not Started</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Blocked</option>
                    <option>On Hold</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Attendees</label>
                <input required value={meetingForm.attendees} onChange={(e) => setMeetingForm({...meetingForm, attendees: e.target.value})} placeholder="E.g. Lamprell team & DF" />
              </div>
              <div className="form-group">
                <label>Initial Outcome / Notes (Optional)</label>
                <textarea rows="3" value={meetingForm.outcome} onChange={(e) => setMeetingForm({...meetingForm, outcome: e.target.value})} placeholder="What's the goal or initial result?" />
              </div>
              <button type="submit" className="submit-btn neon-gradient-btn" style={{ background: 'var(--clr-purple)' }}>
                Save Agenda Item
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Meeting Detail/Outcome Modal */}
      {showMeetingDetail && selectedMeeting && (
        <div className="modal-overlay">
          <div className="modal-content detail-modal">
            <div className="modal-header">
              <h2 className="modal-title"><MessageSquare color="var(--clr-purple)" /> Update Meeting Outcome</h2>
              <button className="close-modal-btn" onClick={() => setShowMeetingDetail(false)}><X /></button>
            </div>
            <div className="modal-form">
              <div className="form-group">
                <label>Agenda Item</label>
                <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>{selectedMeeting.agendaItem}</p>
              </div>
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Attendees</label>
                  <p>{selectedMeeting.attendees}</p>
                </div>
                <div className="form-group flex-1">
                  <label>Status</label>
                  <select 
                    value={selectedMeeting.status} 
                    onChange={async (e) => {
                      const newStatus = e.target.value;
                      const response = await fetch(`http://localhost:5005/api/meetings/${selectedMeeting._id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...selectedMeeting, status: newStatus })
                      });
                      if (response.ok) {
                        const updated = await response.json();
                        setMeetings(meetings.map(m => m._id === updated._id ? updated : m));
                        setSelectedMeeting(updated);
                      }
                    }}
                    style={{ border: `2px solid var(--clr-purple)` }}
                  >
                    <option>Not Started</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                    <option>Blocked</option>
                    <option>On Hold</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>What Happened / Outcome</label>
                <textarea 
                  rows="6" 
                  value={selectedMeeting.outcome} 
                  onChange={(e) => setSelectedMeeting({...selectedMeeting, outcome: e.target.value})}
                  placeholder="Record minutes, decisions, and action items here..."
                  style={{ fontSize: '1.1rem', lineHeight: '1.6' }}
                />
              </div>
              <button 
                className="submit-btn neon-gradient-btn" 
                style={{ background: 'var(--clr-indigo)' }}
                onClick={async () => {
                   const response = await fetch(`http://localhost:5005/api/meetings/${selectedMeeting._id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(selectedMeeting)
                  });
                  if (response.ok) {
                    const updated = await response.json();
                    setMeetings(meetings.map(m => m._id === updated._id ? updated : m));
                    setShowMeetingDetail(false);
                  }
                }}
              >
                Save Protocol / Minutes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <button className="close-modal-btn" onClick={() => setShowCategoryModal(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}><X /></button>
            <div className="modal-header">
              <h2 className="modal-title"><Layers color="var(--clr-purple)" /> Create New Category</h2>
            </div>
            <form className="modal-form" onSubmit={handleCategorySubmit}>
              <div className="form-group">
                <label>Category Name</label>
                <input required value={categoryForm.name} onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})} placeholder="E.g., Client Coordination, Internal Review..." />
              </div>
              <div className="form-group">
                <label>Assign Theme Color</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginTop: '1rem' }}>
                  {['var(--clr-cyan)', 'var(--clr-pink)', 'var(--clr-purple)', 'var(--clr-green)', 'var(--clr-amber)', 'var(--clr-indigo)', '#ff5722', '#795548'].map(color => (
                    <div 
                      key={color} 
                      onClick={() => setCategoryForm({...categoryForm, color})}
                      style={{ 
                        background: color, 
                        height: '40px', 
                        borderRadius: '8px', 
                        cursor: 'pointer',
                        border: categoryForm.color === color ? '3px solid white' : 'none',
                        boxShadow: categoryForm.color === color ? `0 0 15px ${color}` : 'none',
                        transition: 'all 0.2s'
                      }} 
                    />
                  ))}
                </div>
              </div>
              <button type="submit" className="submit-btn neon-gradient-btn" style={{ background: 'var(--clr-purple)', marginTop: '2rem' }}>
                Create Category
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View Deleted Activities Modal */}
      {showDeletedActivities && (
        <div className="modal-overlay">
          <div className="modal-content detail-modal">
            <div className="modal-header" style={{ marginBottom: '2rem' }}>
              <h2 className="modal-title" style={{ color: 'var(--clr-amber)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Archive size={26} />
                Deleted Activities ({deletedActivities.length})
              </h2>
              <button onClick={() => setShowDeletedActivities(false)} className="close-modal-btn">
                <X size={24} />
              </button>
            </div>

            <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
              {deletedActivities.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No deleted activities. All your activities are safe!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {deletedActivities.map((act) => {
                    const isJustDeleted = act._id === lastDeletedActivityId;
                    return (
                      <div 
                        key={act._id}
                        style={{
                          background: isJustDeleted 
                            ? `rgba(${parseInt(act.color.slice(1,3), 16)}, ${parseInt(act.color.slice(3,5), 16)}, ${parseInt(act.color.slice(5,7), 16)}, 0.15)`
                            : `rgba(${parseInt(act.color.slice(1,3), 16)}, ${parseInt(act.color.slice(3,5), 16)}, ${parseInt(act.color.slice(5,7), 16)}, 0.08)`,
                          borderLeft: `4px solid ${act.color}`,
                          borderRight: isJustDeleted ? `3px solid ${act.color}` : 'none',
                          borderTop: isJustDeleted ? `2px solid ${act.color}` : 'none',
                          borderBottom: isJustDeleted ? `2px solid ${act.color}` : 'none',
                          padding: '1.2rem',
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1rem',
                          boxShadow: isJustDeleted ? `0 0 20px ${act.color}40` : 'none',
                          animation: isJustDeleted ? 'pulse 2s ease-in-out infinite' : 'none',
                          transition: 'all 0.3s'
                        }}
                      >
                        {isJustDeleted && (
                          <div style={{
                            position: 'absolute',
                            left: '-12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: act.color,
                            boxShadow: `0 0 10px ${act.color}`
                          }}></div>
                        )}
                        <div style={{ flex: 1 }}>
                          <strong style={{ color: act.color, display: 'block', marginBottom: '0.3rem' }}>
                            {isJustDeleted && '⚡ '}{act.title}
                          </strong>
                          <p style={{ fontSize: '0.85rem', color: '#8b949e', margin: 0 }}>
                            Assigned to {act.assignee} • Category: {act.category} • Priority: {act.priority}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleRestoreFromDeletedView(act)}
                            style={{
                              background: 'var(--clr-green)',
                              color: '#fff',
                              border: 'none',
                              padding: '0.6rem 1rem',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              fontWeight: 'bold',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                          >
                            Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(act._id)}
                            style={{
                              background: '#dc2626',
                              color: '#fff',
                              border: 'none',
                              padding: '0.6rem 1rem',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              fontWeight: 'bold',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                          >
                            Delete Permanently
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal Overlay component */}
      {showAuthModal && (
        <div className="modal-overlay">
          <div className="modal-content auth-modal">
            <button onClick={() => setShowAuthModal(false)} className="close-modal-btn">
              <X size={24} />
            </button>
            <h2 className="modal-title">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            
            {authError && <div className="error-box">{authError}</div>}

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {authMode === 'register' && (
                <div>
                  <label>Username</label>
                  <div className="input-with-icon">
                    <UserIcon size={18} color="#8b949e" />
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. JohnDoe"
                      value={authForm.username}
                      onChange={(e) => setAuthForm({...authForm, username: e.target.value})}
                    />
                  </div>
                </div>
              )}

              <div>
                <label>Email Address</label>
                <div className="input-with-icon">
                  <Mail size={18} color="#8b949e" />
                  <input 
                    required
                    type="email" 
                    placeholder="name@company.com"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label>Password</label>
                <div className="input-with-icon">
                  <Lock size={18} color="#8b949e" />
                  <input 
                    required
                    type="password" 
                    placeholder="••••••••"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn neon-gradient-btn">
                {authMode === 'login' ? 'Login' : 'Sign Up'}
              </button>
            </form>

            <div className="switch-auth-text">
              {authMode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button 
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setAuthError('');
                  setAuthForm({ username: '', email: '', password: '' });
                }}
              >
                {authMode === 'login' ? 'Sign Up' : 'Login'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Activity Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title cyan-text">
                <PlusCircle size={24} /> Add New Activity
              </h2>
              <button onClick={() => setShowModal(false)} className="close-modal-btn">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="modal-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  required
                  type="text" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Activity Title"
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Assignee</label>
                  <input 
                    required
                    type="text" 
                    value={formData.assignee}
                    onChange={(e) => setFormData({...formData, assignee: e.target.value})}
                    placeholder="Who is working on this?"
                  />
                </div>

                <div className="form-group flex-1">
                  <label>Deadline</label>
                  <input 
                    required
                    type="date" 
                    value={formData.deadline}
                    onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                    min="2020-01-01"
                    max="2099-12-31"
                    style={{ colorScheme: 'light' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Subtask Details</label>
                <input 
                  type="text" 
                  value={formData.subtask}
                  onChange={(e) => setFormData({...formData, subtask: e.target.value})}
                  placeholder="Break it down further..."
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                    <option>To-Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>
                
                <div className="form-group flex-1">
                  <label>Priority</label>
                  <select value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Critical</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                  {categories.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Remarks</label>
                <textarea 
                  value={formData.remarks}
                  onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                  placeholder="Any additional notes or updates..."
                  rows="3"
                ></textarea>
              </div>

              <button type="submit" className="submit-btn neon-gradient-btn">
                Save Activity
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Detail / Edit Modal */}
      {showDetailModal && selectedActivity && (
        <div className="modal-overlay">
          <div className="modal-content detail-modal">
            <div className="modal-header">
              <h2 className="modal-title cyan-text" style={{ color: selectedActivity.color }}>
                <FileText size={24} /> {isEditing ? 'Edit Activity Details' : 'Activity Details'}
              </h2>
              <div style={{ display: 'flex', gap: '0.8rem' }}>
                {!isEditing && (
                  <>
                    <button className="edit-action-btn" onClick={() => setIsEditing(true)}>
                      <Edit3 size={20} /> Edit
                    </button>
                    <button className="edit-action-btn" onClick={handleDeleteActivity} style={{ background: '#fee2e2', color: '#dc2626' }}>
                      <Trash2 size={20} /> Delete
                    </button>
                  </>
                )}
                <button onClick={() => setShowDetailModal(false)} className="close-modal-btn">
                  <X size={24} />
                </button>
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleUpdateSubmit} className="modal-form">
                <div className="form-group">
                  <label>Title</label>
                  <input 
                    required
                    type="text" 
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({...editFormData, title: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Assignee</label>
                    <input 
                      required
                      type="text" 
                      value={editFormData.assignee}
                      onChange={(e) => setEditFormData({...editFormData, assignee: e.target.value})}
                    />
                  </div>

                  <div className="form-group flex-1">
                    <label>Deadline</label>
                    <input 
                      required
                      type="date" 
                      value={editFormData.deadline}
                      onChange={(e) => setEditFormData({...editFormData, deadline: e.target.value})}
                      min="2020-01-01"
                      max="2099-12-31"
                      style={{ colorScheme: 'light' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Subtask Details</label>
                  <input 
                    type="text" 
                    value={editFormData.subtask}
                    onChange={(e) => setEditFormData({...editFormData, subtask: e.target.value})}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Status</label>
                    <select value={editFormData.status} onChange={(e) => setEditFormData({...editFormData, status: e.target.value})}>
                      <option>To-Do</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </div>
                  
                  <div className="form-group flex-1">
                    <label>Priority</label>
                    <select value={editFormData.priority || 'Medium'} onChange={(e) => setEditFormData({...editFormData, priority: e.target.value})}>
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select value={editFormData.category} onChange={(e) => setEditFormData({...editFormData, category: e.target.value})}>
                    {categories.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Remarks</label>
                  <textarea 
                    value={editFormData.remarks}
                    onChange={(e) => setEditFormData({...editFormData, remarks: e.target.value})}
                    rows="3"
                  ></textarea>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button type="submit" className="submit-btn" style={{ background: 'linear-gradient(135deg, #f97316, #f59e0b)', flex: 2 }}>
                    <Save size={18} /> Save Updates
                  </button>
                  <button type="button" onClick={() => setIsEditing(false)} className="submit-btn" style={{ background: '#ffedd5', color: '#92400e', flex: 1 }}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="detail-table-container">
                <table className="detail-table">
                  <tbody>
                    <tr>
                      <th>Main Category</th>
                      <td>
                        <span className="category-tag" style={{ background: `${selectedActivity.color}20`, color: selectedActivity.color, borderColor: selectedActivity.color }}>
                          {selectedActivity.category}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th>Activity Title</th>
                      <td style={{ fontWeight: 'bold', color: '#0f172a' }}>{selectedActivity.title}</td>
                    </tr>
                    <tr>
                      <th>Subtask Detail</th>
                      <td style={{ fontStyle: 'italic', color: '#8b949e' }}>{selectedActivity.subtask || 'N/A'}</td>
                    </tr>
                    <tr>
                      <th>Assignee</th>
                      <td style={{ color: '#06b6d4', fontWeight: '800' }}>{selectedActivity.assignee}</td>
                    </tr>
                    <tr>
                      <th>Deadline</th>
                      <td>{formatDate(selectedActivity.deadline)}</td>
                    </tr>
                    <tr>
                      <th>Status</th>
                      <td style={{ color: selectedActivity.color, fontWeight: 'bold' }}>{selectedActivity.status}</td>
                    </tr>
                    <tr>
                      <th>Priority</th>
                      <td>
                        <span className={`priority-tag priority-${(selectedActivity.priority || 'medium').toLowerCase()}`}>
                          {selectedActivity.priority || 'Medium'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <th>Remarks</th>
                      <td style={{ whiteSpace: 'pre-wrap', color: '#0f172a' }}>{selectedActivity.remarks || 'No remarks added.'}</td>
                    </tr>
                    <tr>
                      <th>Recorded By</th>
                      <td>{selectedActivity.createdBy?.username || 'Unknown'} ({selectedActivity.createdBy?.email || 'N/A'})</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
