import { useState } from 'react';
import { HiSearch, HiCheckCircle, HiXCircle, HiAcademicCap } from 'react-icons/hi';

export default function VerifyCertificate() {
  const [certificateId, setCertificateId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  // Dummy certificate data for verification
  const dummyCertificates: Record<string, any> = {
    'CERT-RCT-2024-A1B2C3D4E5': {
      valid: true,
      studentName: 'Current User',
      skill: 'React.js Fundamentals',
      issuedDate: '2024-01-15',
      instructor: 'Sarah Johnson',
      hoursCompleted: 40,
    },
    'CERT-TS-2024-F6G7H8I9J0': {
      valid: true,
      studentName: 'Current User',
      skill: 'Advanced TypeScript',
      issuedDate: '2024-02-20',
      instructor: 'Alex Kumar',
      hoursCompleted: 30,
    },
    'CERT-UX-2024-K1L2M3N4O5': {
      valid: true,
      studentName: 'Current User',
      skill: 'UI/UX Design Principles',
      issuedDate: '2024-03-10',
      instructor: 'Emma Williams',
      hoursCompleted: 35,
    },
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    setVerifying(true);
    setError('');
    setResult(null);

    // Simulate API call
    setTimeout(() => {
      const cert = dummyCertificates[certificateId.toUpperCase()];
      
      if (cert) {
        setResult(cert);
      } else {
        setError('Certificate not found or invalid');
      }
      
      setVerifying(false);
    }, 1000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="glass-hero-blue p-8 md:p-10 mb-8">
        <div className="text-center">
          <h1 className="text-display-sm md:text-display-md text-white mb-2 font-display flex items-center justify-center gap-3">
            <HiAcademicCap className="w-12 h-12" />
            Verify Certificate
          </h1>
          <p className="text-white/80 text-body-lg">
            Enter a certificate ID to verify its authenticity
          </p>
        </div>
      </div>

      {/* Search Form */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="glass-card p-6">
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="label mb-2">Certificate ID</label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={certificateId}
                  onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="e.g., CERT-RCT-2024-A1B2C3D4E5"
                  className="input-glass flex-1"
                />
                <button
                  type="submit"
                  disabled={verifying}
                  className="btn-primary"
                >
                  {verifying ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <HiSearch className="w-5 h-5" />
                      Verify
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <p className="text-xs text-ink/50">
              Certificate IDs are case-insensitive and can be found at the bottom of each certificate
            </p>
          </form>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="max-w-2xl mx-auto mb-8">
          <div className="glass-card-strong p-4 border-l-4 border-l-tomato flex items-start gap-3">
            <HiXCircle className="w-6 h-6 text-tomato flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-tomato mb-1">Invalid Certificate</p>
              <p className="text-sm text-ink/70">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Verification Result */}
      {result && (
        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-8">
            {/* Success Header */}
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-full bg-sage/10 mx-auto mb-4 flex items-center justify-center">
                <HiCheckCircle className="w-12 h-12 text-sage" />
              </div>
              <h2 className="text-headline-lg font-display text-sage mb-2">
                Valid Certificate
              </h2>
              <p className="text-sm text-ink/60">
                This certificate has been verified and is authentic
              </p>
            </div>

            {/* Certificate Details */}
            <div className="glass-card-subtle p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="label-micro mb-1">Recipient</p>
                  <p className="font-semibold text-ink">{result.studentName}</p>
                </div>
                <div>
                  <p className="label-micro mb-1">Skill / Course</p>
                  <p className="font-semibold text-ink">{result.skill}</p>
                </div>
                <div>
                  <p className="label-micro mb-1">Instructor</p>
                  <p className="font-semibold text-ink">{result.instructor}</p>
                </div>
                <div>
                  <p className="label-micro mb-1">Issued Date</p>
                  <p className="font-semibold text-ink">
                    {new Date(result.issuedDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <p className="label-micro mb-1">Hours Completed</p>
                  <p className="font-semibold text-ink">{result.hoursCompleted} hours</p>
                </div>
                <div>
                  <p className="label-micro mb-1">Certificate ID</p>
                  <p className="font-mono text-xs text-ink">{certificateId.toUpperCase()}</p>
                </div>
              </div>
            </div>

            {/* Verification Badge */}
            <div className="mt-6 p-4 bg-sage/5 border border-sage/20 rounded-xl text-center">
              <p className="text-sm text-sage font-medium">
                ✓ Verified by EduSwap Platform
              </p>
              <p className="text-xs text-ink/50 mt-1">
                Verified on {new Date().toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* How to Verify Section */}
      {!result && !error && (
        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-6">
            <h3 className="font-semibold text-headline-md text-ink mb-4">
              How to Verify a Certificate
            </h3>
            <ol className="space-y-3 text-sm text-ink/70">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage/10 text-sage flex items-center justify-center text-xs font-bold">
                  1
                </span>
                <span>
                  Locate the certificate ID at the bottom of the certificate (e.g., CERT-RCT-2024-A1B2C3D4E5)
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage/10 text-sage flex items-center justify-center text-xs font-bold">
                  2
                </span>
                <span>
                  Enter the certificate ID in the search box above
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage/10 text-sage flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <span>
                  Click "Verify" to check the certificate's authenticity
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-sage/10 text-sage flex items-center justify-center text-xs font-bold">
                  4
                </span>
                <span>
                  Review the certificate details to confirm they match the original
                </span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
