import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiAcademicCap,
  HiBookOpen,
  HiClock,
  HiCheckCircle,
  HiCalendar,
  HiChartBar,
} from 'react-icons/hi';

interface CourseProgress {
  courseId: string;
  courseName: string;
  skill: string;
  students: Array<{
    studentId: string;
    studentName: string;
    hoursCompleted: number;
    sessionsCompleted: number;
    startDate: string;
    lastSession: string;
    certificateEligible: boolean;
  }>;
  requiredHours: number;
  totalHoursLogged: number;
}

// Dummy data
const DUMMY_COURSES: CourseProgress[] = [
  {
    courseId: '1',
    courseName: 'Advanced React Patterns',
    skill: 'React',
    requiredHours: 40,
    totalHoursLogged: 125,
    students: [
      {
        studentId: 's1',
        studentName: 'Mike Chen',
        hoursCompleted: 42,
        sessionsCompleted: 14,
        startDate: '2024-01-15',
        lastSession: '2024-03-10',
        certificateEligible: true,
      },
      {
        studentId: 's2',
        studentName: 'Emma Wilson',
        hoursCompleted: 38,
        sessionsCompleted: 12,
        startDate: '2024-02-01',
        lastSession: '2024-03-08',
        certificateEligible: false,
      },
      {
        studentId: 's3',
        studentName: 'David Lee',
        hoursCompleted: 45,
        sessionsCompleted: 15,
        startDate: '2024-01-10',
        lastSession: '2024-03-12',
        certificateEligible: true,
      },
    ],
  },
  {
    courseId: '2',
    courseName: 'TypeScript Mastery',
    skill: 'TypeScript',
    requiredHours: 30,
    totalHoursLogged: 87,
    students: [
      {
        studentId: 's4',
        studentName: 'Lisa Brown',
        hoursCompleted: 32,
        sessionsCompleted: 11,
        startDate: '2024-02-15',
        lastSession: '2024-03-11',
        certificateEligible: true,
      },
      {
        studentId: 's5',
        studentName: 'Alex Kumar',
        hoursCompleted: 28,
        sessionsCompleted: 9,
        startDate: '2024-03-01',
        lastSession: '2024-03-13',
        certificateEligible: false,
      },
      {
        studentId: 's6',
        studentName: 'Sarah Johnson',
        hoursCompleted: 27,
        sessionsCompleted: 9,
        startDate: '2024-02-20',
        lastSession: '2024-03-09',
        certificateEligible: false,
      },
    ],
  },
  {
    courseId: '3',
    courseName: 'Node.js Backend Development',
    skill: 'Node.js',
    requiredHours: 50,
    totalHoursLogged: 156,
    students: [
      {
        studentId: 's7',
        studentName: 'Ryan Taylor',
        hoursCompleted: 52,
        sessionsCompleted: 17,
        startDate: '2024-01-05',
        lastSession: '2024-03-14',
        certificateEligible: true,
      },
      {
        studentId: 's8',
        studentName: 'Olivia Garcia',
        hoursCompleted: 48,
        sessionsCompleted: 16,
        startDate: '2024-01-20',
        lastSession: '2024-03-12',
        certificateEligible: false,
      },
      {
        studentId: 's9',
        studentName: 'James Smith',
        hoursCompleted: 56,
        sessionsCompleted: 19,
        startDate: '2023-12-15',
        lastSession: '2024-03-13',
        certificateEligible: true,
      },
    ],
  },
];

export default function CourseDiary() {
  const navigate = useNavigate();
  const [useDummyData] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  const courses = useDummyData ? DUMMY_COURSES : [];

  const handleIssueCertificate = (courseId: string, studentId: string, studentName: string) => {
    const course = courses.find((c) => c.courseId === courseId);
    const student = course?.students.find((s) => s.studentId === studentId);
    
    if (course && student) {
      // Navigate to certificate generation with query params
      navigate(`/generate-certificate?studentName=${encodeURIComponent(studentName)}&courseName=${encodeURIComponent(course.courseName)}&skill=${encodeURIComponent(course.skill)}&hours=${student.hoursCompleted}`);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="glass-hero-sage p-8 md:p-10 mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-display-sm md:text-display-md text-white mb-2 font-display flex items-center gap-3">
              <HiBookOpen className="w-12 h-12" />
              Course Diary
            </h1>
            <p className="text-white/80 text-body-lg">
              Track your students' progress and manage certificate issuance
            </p>
          </div>
          <HiChartBar className="w-12 h-12 text-white/60 hidden md:block" />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiAcademicCap className="w-5 h-5 text-sage" />
            <p className="label-micro">Total Courses</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">{courses.length}</p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiBookOpen className="w-5 h-5 text-blue-500" />
            <p className="label-micro">Total Students</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">
            {courses.reduce((sum, c) => sum + c.students.length, 0)}
          </p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiClock className="w-5 h-5 text-tomato" />
            <p className="label-micro">Total Hours</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">
            {courses.reduce((sum, c) => sum + c.totalHoursLogged, 0)}
          </p>
        </div>
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <HiCheckCircle className="w-5 h-5 text-amber-500" />
            <p className="label-micro">Eligible for Cert</p>
          </div>
          <p className="text-2xl font-display font-semibold text-ink">
            {courses.reduce(
              (sum, c) => sum + c.students.filter((s) => s.certificateEligible).length,
              0
            )}
          </p>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="space-y-6">
        {courses.map((course) => (
          <div key={course.courseId} className="glass-card p-6">
            {/* Course Header */}
            <div
              className="flex items-start justify-between mb-5 cursor-pointer"
              onClick={() =>
                setSelectedCourse(selectedCourse === course.courseId ? null : course.courseId)
              }
            >
              <div>
                <h2 className="text-headline-lg font-display text-ink mb-2">
                  {course.courseName}
                </h2>
                <div className="flex items-center gap-4 text-sm text-ink/60">
                  <span className="badge badge-sage">{course.skill}</span>
                  <span className="flex items-center gap-1">
                    <HiBookOpen className="w-4 h-4" />
                    {course.students.length} students
                  </span>
                  <span className="flex items-center gap-1">
                    <HiClock className="w-4 h-4" />
                    {course.totalHoursLogged} hours logged
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink/50 mb-1">Certificate Requirement</p>
                <p className="text-2xl font-bold text-sage">{course.requiredHours}h</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-ink/60">Course Progress</span>
                <span className="text-sm font-medium text-sage">
                  {Math.round((course.totalHoursLogged / (course.requiredHours * course.students.length)) * 100)}%
                </span>
              </div>
              <div className="h-2 bg-ink/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-sage rounded-full transition-all"
                  style={{
                    width: `${Math.min((course.totalHoursLogged / (course.requiredHours * course.students.length)) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Students Table */}
            {selectedCourse === course.courseId && (
              <div className="glass-card-subtle p-5 animate-fadeIn">
                <h3 className="font-semibold text-headline-sm text-ink mb-4">
                  Student Progress
                </h3>
                <div className="space-y-3">
                  {course.students.map((student) => {
                    const progress = (student.hoursCompleted / course.requiredHours) * 100;
                    const hoursRemaining = Math.max(0, course.requiredHours - student.hoursCompleted);

                    return (
                      <div
                        key={student.studentId}
                        className="glass-card p-4 hover:shadow-glass-lg transition-all"
                      >
                        <div className="flex items-start gap-4">
                          {/* Avatar */}
                          <div className="w-12 h-12 rounded-full bg-gradient-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                            {student.studentName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold text-ink mb-1">
                                  {student.studentName}
                                </h4>
                                <div className="flex items-center gap-3 text-xs text-ink/60">
                                  <span className="flex items-center gap-1">
                                    <HiCalendar className="w-3 h-3" />
                                    Started{' '}
                                    {new Date(student.startDate).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <HiBookOpen className="w-3 h-3" />
                                    {student.sessionsCompleted} sessions
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <HiClock className="w-3 h-3" />
                                    Last:{' '}
                                    {new Date(student.lastSession).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </span>
                                </div>
                              </div>
                              {student.certificateEligible ? (
                                <span className="badge-status-completed flex items-center gap-1">
                                  <HiCheckCircle className="w-4 h-4" />
                                  Eligible
                                </span>
                              ) : (
                                <span className="badge-status-pending">
                                  {hoursRemaining}h remaining
                                </span>
                              )}
                            </div>

                            {/* Progress Bar */}
                            <div className="mb-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-ink/50">
                                  {student.hoursCompleted}h / {course.requiredHours}h
                                </span>
                                <span className="text-xs font-medium text-sage">
                                  {Math.round(progress)}%
                                </span>
                              </div>
                              <div className="h-1.5 bg-ink/5 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    student.certificateEligible
                                      ? 'bg-gradient-sage'
                                      : 'bg-gradient-blue'
                                  }`}
                                  style={{ width: `${Math.min(progress, 100)}%` }}
                                />
                              </div>
                            </div>

                            {/* Actions */}
                            {student.certificateEligible && (
                              <button
                                onClick={() =>
                                  handleIssueCertificate(
                                    course.courseId,
                                    student.studentId,
                                    student.studentName
                                  )
                                }
                                className="btn-primary btn-sm"
                              >
                                <HiAcademicCap className="w-4 h-4" />
                                Issue Certificate
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="empty-state">
          <HiBookOpen className="empty-state-icon" />
          <p className="empty-state-title">No courses yet</p>
          <p className="empty-state-text">
            Start teaching sessions to track your students' progress
          </p>
        </div>
      )}
    </div>
  );
}
