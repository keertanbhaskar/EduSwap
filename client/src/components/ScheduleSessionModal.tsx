import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { HiX, HiCalendar, HiClock, HiUser, HiAcademicCap, HiCheckCircle } from "react-icons/hi";

interface ScheduleSessionModalProps {
  onClose: () => void;
  onSchedule: (sessionData: any) => void;
  preselectedStudentId?: string;
  preselectedStudentName?: string; // Add student name to show in UI
}

const ScheduleSessionModal: React.FC<ScheduleSessionModalProps> = ({
  onClose,
  onSchedule,
  preselectedStudentId,
  preselectedStudentName,
}) => {
  const [formData, setFormData] = useState({
    studentId: preselectedStudentId || "",
    skillId: "",
    title: "",
    description: "",
    scheduledStartTime: "",
  });
  const [students, setStudents] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(!preselectedStudentId); // Don't load if preselected
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [error, setError] = useState("");

  // Set minimum date to now
  const now = new Date();
  const minDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  useEffect(() => {
    // Only fetch students if no preselected student
    if (!preselectedStudentId) {
      api
        .get("/users")
        .then((res) => {
          setStudents(res.data.users || []);
        })
        .catch((err) => {
          console.error("Failed to load students:", err);
          
          // Use dummy students as fallback for demo
          const dummyStudents = [
            { _id: 's1', name: 'Alex Thompson', email: 'alex.thompson@eduswap.demo' },
            { _id: 's2', name: 'Jamie Rodriguez', email: 'jamie.rodriguez@eduswap.demo' },
            { _id: 's3', name: 'Taylor Kim', email: 'taylor.kim@eduswap.demo' },
            { _id: 's4', name: 'Morgan Chen', email: 'morgan.chen@eduswap.demo' },
            { _id: 's5', name: 'Jordan Smith', email: 'jordan.smith@eduswap.demo' }
          ];
          setStudents(dummyStudents);
          console.log("Using demo students for scheduling");
        })
        .finally(() => setLoadingStudents(false));
    }

    // Always fetch skills
    api
      .get("/skills")
      .then((res) => {
        setSkills(res.data.skills || []);
      })
      .catch((err) => {
        console.error("Failed to load skills:", err);
        
        // Use dummy skills as fallback
        const dummySkills = [
          { _id: 'skill-1', title: 'React.js' },
          { _id: 'skill-2', title: 'Node.js' },
          { _id: 'skill-3', title: 'UI/UX Design' },
          { _id: 'skill-4', title: 'Python' },
          { _id: 'skill-5', title: 'JavaScript' }
        ];
        setSkills(dummySkills);
        console.log("Using demo skills for scheduling");
      })
      .finally(() => setLoadingSkills(false));
  }, [preselectedStudentId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.studentId) {
      setError("Please select a student");
      return;
    }
    if (!formData.title.trim()) {
      setError("Please enter a session title");
      return;
    }
    if (!formData.scheduledStartTime) {
      setError("Please select a start time");
      return;
    }

    // Check if date is in the past
    const selectedDate = new Date(formData.scheduledStartTime);
    if (selectedDate < new Date()) {
      setError("Please select a future date and time");
      return;
    }

    onSchedule({
      studentId: formData.studentId,
      skillId: formData.skillId || undefined,
      title: formData.title,
      description: formData.description,
      scheduledStartTime: new Date(formData.scheduledStartTime).toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-card-strong max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-ink/10">
          <div>
            <h2 className="text-headline-lg font-display text-ink">Schedule Session</h2>
            <p className="text-sm text-ink/60 mt-1">Create a new live teaching session</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-ink/5 transition-colors"
          >
            <HiX className="w-6 h-6 text-ink/70" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mx-6 mt-6 p-3 bg-tomato/10 border border-tomato/30 rounded-lg">
            <p className="text-sm text-tomato">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Student Selection - Show info box if preselected, dropdown otherwise */}
          {preselectedStudentId && preselectedStudentName ? (
            <div>
              <label className="label mb-2 flex items-center gap-2">
                <HiUser className="w-4 h-4 text-sage" />
                Teaching To
              </label>
              <div className="glass-card-subtle p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-sage flex items-center justify-center font-display font-semibold text-white">
                  {preselectedStudentName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-ink">{preselectedStudentName}</p>
                  <p className="text-xs text-ink/60">Student selected from request</p>
                </div>
                <HiCheckCircle className="w-5 h-5 text-sage" />
              </div>
            </div>
          ) : (
            <div>
              <label className="label mb-2 flex items-center gap-2">
                <HiUser className="w-4 h-4 text-sage" />
                Select Student *
              </label>
              {loadingStudents ? (
                <div className="text-ink/60 text-sm">Loading students...</div>
              ) : (
                <select
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                  className="input-glass w-full"
                  required
                >
                  <option value="">Choose a student</option>
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name} ({student.email})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="label mb-2">Session Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Advanced JavaScript Concepts"
              className="input-glass w-full"
              required
            />
          </div>

          {/* Skill Selection */}
          <div>
            <label className="label mb-2 flex items-center gap-2">
              <HiAcademicCap className="w-4 h-4 text-sage" />
              Select Skill (Optional)
            </label>
            {loadingSkills ? (
              <div className="text-ink/60 text-sm">Loading skills...</div>
            ) : (
              <select
                name="skillId"
                value={formData.skillId}
                onChange={handleChange}
                className="input-glass w-full"
              >
                <option value="">Choose a skill</option>
                {skills.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="label mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Add any details about the session..."
              rows={3}
              className="input-glass w-full resize-none"
            />
          </div>

          {/* Start Time */}
          <div>
            <label className="label mb-2 flex items-center gap-2">
              <HiCalendar className="w-4 h-4 text-sage" />
              <HiClock className="w-4 h-4 text-sage" />
              Start Time *
            </label>
            <input
              type="datetime-local"
              name="scheduledStartTime"
              value={formData.scheduledStartTime}
              onChange={handleChange}
              min={minDateTime}
              className="input-glass w-full"
              required
            />
            <p className="text-xs text-ink/50 mt-1">
              Select a future date and time for the session
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t border-ink/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 btn-primary"
              disabled={loadingSkills}
            >
              Schedule Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleSessionModal;
