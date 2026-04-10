import { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, Download, ArrowLeft, CheckCircle, GraduationCap, Star, Shield } from "lucide-react";

interface CertificateData {
  id: number;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  courseLevel: string;
  instructorName: string;
  completedAt: string;
  certificateNumber: string;
}

export default function CertificatePage() {
  const { enrollmentId } = useParams<{ enrollmentId: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [cert, setCert] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    const token = localStorage.getItem("token");
    const baseUrl = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
    fetch(`${baseUrl}/api/enrollments/${enrollmentId}/certificate`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({ message: "Failed to load certificate" }));
          throw new Error(d.message || "Failed to load certificate");
        }
        return r.json();
      })
      .then((data) => { setCert(data); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [enrollmentId, isAuthenticated, authLoading]);

  const handlePrint = () => {
    window.print();
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-4">
        <Skeleton className="w-full max-w-3xl h-96 rounded-2xl" />
        <p className="text-muted-foreground text-sm">Loading your certificate…</p>
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-4 text-center">
        <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
          <Award className="w-8 h-8 text-destructive" />
        </div>
        <h2 className="text-xl font-bold">Certificate Not Available</h2>
        <p className="text-muted-foreground max-w-sm">{error || "This certificate could not be found. Make sure you've completed all lessons in the course."}</p>
        <Button variant="outline" onClick={() => navigate("/dashboard")} className="gap-2 mt-2">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  const completionDate = new Date(cert.completedAt).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });

  const levelLabel: Record<string, string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    all: "All Levels",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      {/* Action bar */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <Button variant="outline" onClick={() => navigate("/dashboard")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Button>
        <div className="flex gap-2">
          <Button onClick={handlePrint} className="gap-2">
            <Download className="w-4 h-4" /> Download / Print
          </Button>
        </div>
      </div>

      {/* Certificate */}
      <div ref={printRef} className="max-w-4xl mx-auto">
        <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border border-amber-200 print:shadow-none print:rounded-none">
          {/* Top decorative bar */}
          <div className="h-3 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500" />

          {/* Corner decorations */}
          <div className="absolute top-8 left-8 w-20 h-20 border-4 border-amber-300/50 rounded-full opacity-40" />
          <div className="absolute top-8 right-8 w-20 h-20 border-4 border-amber-300/50 rounded-full opacity-40" />
          <div className="absolute bottom-8 left-8 w-16 h-16 border-4 border-blue-300/40 rounded-full opacity-40" />
          <div className="absolute bottom-8 right-8 w-16 h-16 border-4 border-blue-300/40 rounded-full opacity-40" />

          <div className="px-10 sm:px-16 py-12 relative">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-extrabold text-primary tracking-tight">Edu-Portal</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                <Shield className="w-3 h-3" /> Verified Certificate of Completion
              </div>
            </div>

            {/* Divider with stars */}
            <div className="flex items-center gap-3 mb-8">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300 to-amber-200" />
              <div className="flex gap-1">
                {[1, 2, 3].map((i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
              </div>
              <div className="flex-1 h-px bg-gradient-to-l from-transparent via-amber-300 to-amber-200" />
            </div>

            {/* Body */}
            <div className="text-center space-y-4 mb-8">
              <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">This certifies that</p>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight" style={{ fontFamily: "Georgia, serif" }}>
                {cert.studentName}
              </h1>
              <p className="text-slate-500 text-sm">has successfully completed the course</p>
              <div className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/20 rounded-2xl py-5 px-8 inline-block">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 leading-snug">{cert.courseTitle}</h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full capitalize">
                    {levelLabel[cert.courseLevel] || cert.courseLevel}
                  </span>
                </div>
              </div>
              <p className="text-slate-500 text-sm">
                Instructed by <span className="font-semibold text-slate-700">{cert.instructorName}</span>
              </p>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-8">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200 to-slate-100" />
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div className="flex-1 h-px bg-gradient-to-l from-transparent via-slate-200 to-slate-100" />
            </div>

            {/* Footer row */}
            <div className="grid grid-cols-3 gap-6 text-center mb-8">
              <div>
                <div className="w-16 mx-auto mb-2 border-b-2 border-slate-300" />
                <p className="text-xs text-slate-500 uppercase tracking-wider">Date Issued</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{completionDate}</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center shadow-md mb-2">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <p className="text-xs text-slate-400">Edu-Portal</p>
              </div>
              <div>
                <div className="w-16 mx-auto mb-2 border-b-2 border-slate-300" />
                <p className="text-xs text-slate-500 uppercase tracking-wider">Instructor</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{cert.instructorName}</p>
              </div>
            </div>

            {/* Certificate number */}
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-5 py-2.5">
                <Shield className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-500 font-mono">Certificate No: <span className="font-bold text-slate-700">{cert.certificateNumber}</span></span>
              </div>
            </div>
          </div>

          {/* Bottom decorative bar */}
          <div className="h-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
        </div>

        {/* Details below certificate */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
          {[
            { icon: CheckCircle, label: "Course Completed", value: completionDate, color: "text-green-600" },
            { icon: Award, label: "Certificate ID", value: cert.certificateNumber, color: "text-primary", mono: true },
            { icon: Shield, label: "Verification", value: "Verified by Edu-Portal", color: "text-blue-600" },
          ].map(({ icon: Icon, label, value, color, mono }) => (
            <div key={label} className="bg-card border border-border rounded-xl p-4 flex items-start gap-3">
              <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${color}`} />
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-sm font-semibold mt-0.5 ${mono ? "font-mono" : ""}`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print\\:hidden { display: none !important; }
          [ref] * { visibility: visible; }
          .max-w-4xl { max-width: 100% !important; margin: 0 !important; }
        }
      `}</style>
    </div>
  );
}
