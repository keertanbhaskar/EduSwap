import { useRef } from 'react';
import { HiDownload, HiCheckCircle, HiQrcode } from 'react-icons/hi';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface CertificatePreviewProps {
  studentName: string;
  courseName: string;
  skill: string;
  mentorName: string;
  hoursCompleted: number;
  dateIssued: string;
  certificateId: string;
  onDownload?: () => void;
}

export default function CertificatePreview({
  studentName,
  courseName,
  skill,
  mentorName,
  hoursCompleted,
  dateIssued,
  certificateId,
  onDownload,
}: CertificatePreviewProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (onDownload) {
      onDownload();
      return;
    }

    // Generate PDF using html2canvas and jspdf
    if (!certificateRef.current) return;

    try {
      // Show loading state
      const certificate = certificateRef.current;
      
      // Capture the certificate as canvas
      const canvas = await html2canvas(certificate, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      // Convert to PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      // A4 landscape dimensions: 297mm x 210mm
      const pdfWidth = 297;
      const pdfHeight = 210;
      
      // Calculate image dimensions to fit PDF
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      
      // Center vertically if needed
      const yOffset = imgHeight < pdfHeight ? (pdfHeight - imgHeight) / 2 : 0;

      pdf.addImage(imgData, 'PNG', 0, yOffset, imgWidth, imgHeight);
      
      // Download the PDF
      const fileName = `certificate-${certificateId}.pdf`;
      pdf.save(fileName);
      
      console.log('✅ Certificate downloaded:', fileName);
    } catch (error) {
      console.error('❌ Failed to generate certificate:', error);
      alert('Failed to download certificate. Please try again.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Certificate Preview */}
      <div
        ref={certificateRef}
        className="relative w-full bg-white rounded-2xl shadow-2xl overflow-hidden"
        style={{ 
          maxWidth: '800px', 
          margin: '0 auto',
          aspectRatio: '1.414',
          minHeight: '565px'
        }}
      >
        {/* Corner Decorations */}
        <div className="absolute top-0 left-0 w-20 h-20">
          <div className="absolute inset-0 bg-gradient-to-br from-sage to-sage/70 transform -rotate-45 -translate-x-10 -translate-y-10" />
        </div>
        <div className="absolute top-0 right-0 w-20 h-20">
          <div className="absolute inset-0 bg-gradient-to-bl from-blue-600 to-blue-500 transform rotate-45 translate-x-10 -translate-y-10" />
        </div>
        <div className="absolute bottom-0 left-0 w-20 h-20">
          <div className="absolute inset-0 bg-gradient-to-tr from-tomato to-tomato/70 transform rotate-45 -translate-x-10 translate-y-10" />
        </div>
        <div className="absolute bottom-0 right-0 w-20 h-20">
          <div className="absolute inset-0 bg-gradient-to-tl from-amber-500 to-amber-400 transform -rotate-45 translate-x-10 translate-y-10" />
        </div>

        {/* Border Frame */}
        <div className="absolute inset-5 border-2 border-sage/30 rounded-lg" />

        {/* Content */}
        <div className="relative h-full flex flex-col items-center justify-between px-12 py-8 text-center">
          
          {/* Top Section - Title */}
          <div className="w-full pt-4">
            <h1
              className="text-5xl font-display font-bold text-ink mb-1 tracking-wide"
              style={{ fontFamily: 'Georgia, serif', letterSpacing: '0.05em' }}
            >
              CERTIFICATE
            </h1>
            <div className="flex items-center gap-3 justify-center text-ink/50 mb-6">
              <div className="h-px w-16 bg-ink/30" />
              <span className="text-xs uppercase tracking-widest">of Achievement</span>
              <div className="h-px w-16 bg-ink/30" />
            </div>

            {/* Presentation Line */}
            <p className="text-xs text-ink/60 italic mb-3">This is proudly presented to</p>

            {/* Recipient Name */}
            <h2
              className="text-4xl font-display mb-2 text-sage"
              style={{ fontFamily: 'Brush Script MT, cursive' }}
            >
              {studentName}
            </h2>
            <div className="h-0.5 w-64 bg-gradient-sage mx-auto" />
          </div>

          {/* Middle Section - Description & Seal */}
          <div className="w-full flex-1 flex flex-col items-center justify-center py-4">
            {/* Description */}
            <p className="text-sm text-ink/70 max-w-2xl mb-6 leading-relaxed">
              For successfully completing <strong>{hoursCompleted} hours</strong> of intensive
              training in{' '}
              <strong>
                {courseName} ({skill})
              </strong>{' '}
              and demonstrating exceptional dedication to continuous learning and skill mastery.
            </p>

            {/* Seal Badge */}
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 shadow-lg" />
              <div className="absolute inset-2 rounded-full border-4 border-white/30 flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Bottom Section - Signatures & Verification */}
          <div className="w-full pb-4">
            {/* Signature Section */}
            <div className="flex items-end justify-center gap-24 mb-6">
              <div className="flex-1 max-w-[200px] text-center">
                <p className="text-sm font-semibold text-ink mb-1">{mentorName}</p>
                <div className="h-px bg-ink/30 mb-1" />
                <p className="text-xs text-ink/50 uppercase tracking-wider">Instructor</p>
              </div>
              <div className="flex-1 max-w-[200px] text-center">
                <p className="text-sm font-semibold text-ink mb-1">
                  {new Date(dateIssued).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
                <div className="h-px bg-ink/30 mb-1" />
                <p className="text-xs text-ink/50 uppercase tracking-wider">Date Issued</p>
              </div>
            </div>

            {/* Verification Section */}
            <div className="flex items-center justify-center gap-4 pt-2">
              {/* QR Code */}
              <div className="w-14 h-14 border border-ink/20 rounded flex items-center justify-center bg-gray-50 flex-shrink-0">
                <HiQrcode className="w-9 h-9 text-ink/40" />
              </div>
              
              {/* Verification Text */}
              <div className="text-left">
                <p className="text-xs font-medium text-ink">
                  Verify at: <span className="text-blue-600">eduswap.com/verify</span>
                </p>
                <p className="text-xs text-ink/50 font-mono mt-0.5">
                  {certificateId}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
          <p className="text-9xl font-bold text-ink transform -rotate-45">EDUSWAP</p>
        </div>
      </div>

      {/* Download Button */}
      <div className="flex justify-center">
        <button onClick={handleDownload} className="btn-primary">
          <HiDownload className="w-5 h-5" />
          Download Certificate
        </button>
      </div>
    </div>
  );
}
