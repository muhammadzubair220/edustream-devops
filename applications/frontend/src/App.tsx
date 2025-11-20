import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

interface Course {
  id: number;
  title: string;
  description: string;
  region: string;
}

const App: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [analytics, setAnalytics] = useState({ total_events: 0, unique_users: 0 });

  useEffect(() => {
    fetchCourses();
    detectRegion();
    fetchAnalytics();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const detectRegion = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/region`);
      setRegion(response.data.region);
    } catch (error) {
      console.error('Error detecting region:', error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:3001/reports/user-engagement');
      setAnalytics(response.data.data || { total_events: 0, unique_users: 0 });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setAnalytics({ total_events: 0, unique_users: 0 });
    }
  };

  const trackEvent = async (courseId: number, eventType: string) => {
    try {
      const response = await axios.post('http://localhost:3001/track', {
        userId: Math.floor(Math.random() * 1000) + 1,
        courseId,
        eventType,
        region,
        metadata: { timestamp: new Date().toISOString(), browser: navigator.userAgent }
      });
      console.log('Event tracked:', response.data);
      setTimeout(() => fetchAnalytics(), 500);
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  };

  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course);
    trackEvent(course.id, 'course_view');
  };

  const handleEnroll = (courseId: number) => {
    const course = courses.find(c => c.id === courseId);
    trackEvent(courseId, 'course_enroll');
    alert(`✅ Successfully enrolled in: ${course?.title}!\n🎯 You can now access all course materials.`);
  };

  if (loading) return (
    <div className="loading">
      <div className="spinner"></div>
      <p>Loading courses...</p>
    </div>
  );

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>🎓 EduStream</h1>
          <p className="subtitle">Global Educational Platform</p>
          <div className="region-info">
            <span className="region-badge">📍 {region}</span>
          </div>
        </div>
      </header>

      <div className="dashboard">
        <div className="stats">
          <div className="stat-card" onClick={() => alert('📊 Course Statistics:\n• Cloud Computing: 45% completion\n• Kubernetes: 32% completion\n• AWS Architecture: 28% completion')}>
            <h3>{courses.length}</h3>
            <p>Available Courses</p>
          </div>
          <div className="stat-card">
            <h3>{analytics.total_events || 0}</h3>
            <p>Total Events</p>
          </div>
          <div className="stat-card">
            <h3>{analytics.unique_users || 0}</h3>
            <p>Active Users</p>
          </div>
        </div>
      </div>

      <main className="main-content">
        <div className="courses-section">
          <h2>📚 Available Courses</h2>
          <div className="courses-grid">
            {courses.map(course => (
              <div key={course.id} className="course-card" onClick={() => handleCourseClick(course)}>
                <div className="course-header">
                  <h3>{course.title}</h3>
                  <span className="region-tag">{course.region}</span>
                </div>
                <p className="course-description">{course.description}</p>
                <div className="course-actions">
                  <button 
                    className="btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEnroll(course.id);
                    }}
                  >
                    📖 Enroll Now
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      trackEvent(course.id, 'video_preview');
                      alert(`🎬 Preview for: ${course.title}\n📹 Video would start playing here...`);
                    }}
                  >
                    ▶️ Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedCourse && (
          <div className="course-detail">
            <div className="course-detail-header">
              <h2>📖 {selectedCourse.title}</h2>
              <button 
                className="close-btn"
                onClick={() => setSelectedCourse(null)}
              >
                ✖️
              </button>
            </div>
            <p className="course-detail-desc">{selectedCourse.description}</p>
            <div className="video-placeholder">
              <div className="video-controls">
                <button 
                  className="play-btn"
                  onClick={() => {
                    trackEvent(selectedCourse.id, 'video_play');
                    alert('🎬 Video is now playing!');
                  }}
                >
                  ▶️ Play Video
                </button>
                <span className="video-info">
                  📍 Region: {selectedCourse.region} | 🔄 HD Quality
                </span>
              </div>
            </div>
            <div className="course-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '0%'}}></div>
              </div>
              <p>Progress: 0% Complete</p>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>© 2026 EduStream - Powered by Multi-Regional Architecture</p>
      </footer>
    </div>
  );
};

export default App;
