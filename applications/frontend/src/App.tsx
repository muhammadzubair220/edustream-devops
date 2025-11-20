import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

interface Course {
  id: number;
  title: string;
  description: string;
  videoUrl: string;
}

const App: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState('');

  useEffect(() => {
    fetchCourses();
    detectRegion();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const detectRegion = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/region`);
      setRegion(response.data.region);
    } catch (error) {
      console.error('Error detecting region:', error);
    }
  };

  if (loading) return <div>Loading courses...</div>;

  return (
    <div className="app">
      <header>
        <h1>EduStream - Global Educational Platform</h1>
        <p>Your Region: {region}</p>
      </header>
      <main>
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <video controls src={course.videoUrl} />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;
