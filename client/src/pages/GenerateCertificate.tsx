import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { HiArrowLeft, HiAcademicCap } from 'react-icons/hi';
import CertificatePreview from '../components/CertificatePreview';

export default function GenerateCertificate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Get params from URL or use defaults
  const [studentName, setStudentName] = useState(searchParams.get('studentName') || 'Mike Chen');
  const [courseName, setCourseName] = useState(searchParams.get('courseName') || 'Advanced React Patterns');
  const [skill, setSkill] = useState(searchParams.get('skill') || 'React');
  const [mentorName] = useState('Sarah Johnson'); // From logged-in user
  const [hoursCompleted, setHoursCompleted] = useState(Number(searchParams.get('hours')) || 42);
  const [dateIssued] = useState(new Date().toISOString());
  const [certificateId] = useState(`CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);

  const handleDownload = async () => {
    console.log(`📥 Downloading certificate ${certificateId}...`);
    // The download is handled by CertificatePreview component
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="btn-ghost btn-sm">
          <HiArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-headline-lg font-display text-ink flex items-center gap-3">
            <HiAcademicCap className="w-8 h-8 text-sage" />
            Generate Certificate
          </h1>
          <p className="text-sm text-ink/60 mt-1">
            Preview and download the certificate
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 sticky top-8">
            <h2 className="text-headline-md font-semibold text-ink mb-4">
              Certificate Details
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="label mb-2">Student Name</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="input-glass w-full"
                  placeholder="Enter student name"
                />
              </div>

              <div>
                <label className="label mb-2">Course Name</label>
                <input
                  type="text"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="input-glass w-full"
                  placeholder="Enter course name"
                />
              </div>

              <div>
                <label className="label mb-2">Skill</label>
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  className="input-glass w-full"
                  placeholder="Enter skill"
                />
              </div>

              <div>
                <label className="label mb-2">Hours Completed</label>
                <input
                  type="number"
                  value={hoursCompleted}
                  onChange={(e) => setHoursCompleted(Number(e.target.value))}
                  className="input-glass w-full"
                  placeholder="Enter hours"
                  min="1"
                />
              </div>

              <div className="pt-4 border-t border-ink/10">
                <div className="space-y-2 text-sm text-ink/60">
                  <div className="flex justify-between">
                    <span>Instructor:</span>
                    <span className="font-medium text-ink">{mentorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Issue Date:</span>
                    <span className="font-medium text-ink">
                      {new Date(dateIssued).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Certificate ID:</span>
                    <span className="font-mono text-xs text-ink">{certificateId}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Certificate Preview */}
        <div className="lg:col-span-2">
          <CertificatePreview
            studentName={studentName}
            courseName={courseName}
            skill={skill}
            mentorName={mentorName}
            hoursCompleted={hoursCompleted}
            dateIssued={dateIssued}
            certificateId={certificateId}
            onDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  );
}
