import { useLocation } from "wouter";
import { useGetStudentDashboard, useGetMyEnrollments } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, BookOpen, Clock, CheckCircle, TrendingUp, Play, GraduationCap, Download } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: dashboard, isLoading } = useGetStudentDashboard();
  const { data: enrollments } = useGetMyEnrollments();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const stats = [
    { label: "Enrolled Courses", value: dashboard?.enrolledCount || 0, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Completed", value: dashboard?.completedCount || 0, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "In Progress", value: dashboard?.inProgressCount || 0, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
    { label: "Certificates", value: dashboard?.certificatesCount || 0, icon: Award, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-1">Welcome back, {user?.name?.split(" ")[0]}!</h1>
          <p className="text-muted-foreground">Continue your learning journey</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-card border border-card-border rounded-xl p-5">
              <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Hours learned */}
        {dashboard?.totalHoursLearned != null && dashboard.totalHoursLearned > 0 && (
          <div className="bg-gradient-to-r from-primary to-accent rounded-xl p-6 text-white flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm mb-1">Total Learning Time</p>
              <p className="text-3xl font-bold">{dashboard.totalHoursLearned} hours</p>
              <p className="text-white/70 text-sm mt-1">Keep up the great work!</p>
            </div>
            <Clock className="w-16 h-16 text-white/30" />
          </div>
        )}

        {/* Achievements */}
        {dashboard?.achievements && dashboard.achievements.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4">Your Achievements</h2>
            <div className="flex flex-wrap gap-3">
              {dashboard.achievements.map((achievement: string) => (
                <div key={achievement} className="flex items-center gap-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-full px-4 py-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-800 dark:text-amber-300">{achievement}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* In-progress courses */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Continue Learning</h2>
            <Button variant="outline" size="sm" onClick={() => navigate("/courses")}>Browse More</Button>
          </div>

          {!enrollments?.length ? (
            <div className="text-center py-12 border border-dashed border-border rounded-xl">
              <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Start your learning journey today</p>
              <Button onClick={() => navigate("/courses")}>Browse Courses</Button>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enrollment: any) => (
                <div key={enrollment.id} className="bg-card border border-card-border rounded-xl p-5 flex gap-4 items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-sm leading-snug mb-0.5">{enrollment.course?.title}</h3>
                        <p className="text-xs text-muted-foreground">by {enrollment.course?.instructorName}</p>
                      </div>
                      {enrollment.certificateIssued && (
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs border-0 flex-shrink-0">
                          <Award className="w-3 h-3 mr-1" /> Certified
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                      <Progress value={enrollment.progress} className="flex-1 h-2" />
                      <span className="text-xs font-medium text-muted-foreground w-10 flex-shrink-0">{Math.round(enrollment.progress)}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {enrollment.completedLessons?.length || 0} of {enrollment.course?.lessonCount || 0} lessons completed
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant={enrollment.progress === 100 ? "outline" : "default"}
                      className="gap-1"
                      onClick={() => navigate(`/learn/${enrollment.courseId}`)}
                    >
                      <Play className="w-3 h-3" />
                      {enrollment.progress === 100 ? "Review" : enrollment.progress > 0 ? "Continue" : "Start"}
                    </Button>
                    {enrollment.certificateIssued && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-1 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100"
                        onClick={() => navigate(`/certificate/${enrollment.id}`)}
                      >
                        <Download className="w-3 h-3" />
                        Certificate
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
