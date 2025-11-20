import React from 'react';

interface Course {
  id: number;
  title: string;
  description: string;
  region: string;
}

interface CourseCardProps {
  course: Course;
  onCourseClick: (course: Course) => void;
  onEnroll: (courseId: number) => void;
  onPreview: (courseId: number) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onCourseClick, onEnroll, onPreview }) => {
  return (
    <div className="course-card" onClick={() => onCourseClick(course)}>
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
            onEnroll(course.id);
          }}
        >
          📖 Enroll Now
        </button>
        <button 
          className="btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(course.id);
          }}
        >
          ▶️ Preview
        </button>
      </div>
    </div>
  );
};

export default CourseCard;