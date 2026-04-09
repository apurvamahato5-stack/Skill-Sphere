import { useLocation } from "wouter";
import { useGetDashboardStats, useListCourses } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen, Users, DollarSign, Star, Plus, Eye,
} from "lucide-react";

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: dashboard, isLoading } = useGetDashboardStats();
  const { data: myCoursesData } = useListCourses({ limit: 50 });

  const myCourses = myCoursesData?.courses?.filter((c: any) => c.instructorName === user?.name) || [];

  const totalStudents = myCourses.reduce((sum: number, c: any) => sum + (c.enrollmentCount || 0), 0);
  const totalRevenue = myCourses.reduce((sum: number, c: any) => sum + (c.enrollmentCount * c.price * 0.7), 0);
  const avgRating = myCourses.length
    ? myCourses.reduce((s: number, c: any) => s + (c.rating || 0), 0) / myCourses.length
    : 0;

  const stats = [
    { label: "My Courses", value: myCourses.length, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Est. Revenue", value: `₹${Math.round(totalRevenue).toLocaleString()}`, icon: DollarSign, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { label: "Avg Rating", value: avgRating.toFixed(1), icon: Star, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">Instructor Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name?.split(" ")[0]}!</p>
          </div>
          <Button onClick={() => navigate("/courses/new")} className="gap-2">
            <Plus className="w-4 h-4" /> Create Course
          </Button>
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

        {/* My courses */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">My Courses</h2>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : !myCourses.length ? (
            <div className="text-center py-12 border border-dashed border-border rounded-xl">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Create your first course and start earning</p>
              <Button onClick={() => navigate("/courses/new")} className="gap-2">
                <Plus className="w-4 h-4" /> Create Your First Course
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {myCourses.map((course: any) => (
                <div key={course.id} className="bg-card border border-card-border rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-sm">{course.title}</h3>
                        <Badge
                          variant="secondary"
                          className={course.isPublished
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"}
                        >
                          {course.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" />{course.enrollmentCount} students</span>
                        <span className="flex items-center gap-1"><Star className="w-4 h-4" />{course.rating?.toFixed(1) || "No ratings"}</span>
                        <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" />₹{course.price.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/courses/${course.id}`)} className="gap-1">
                        <Eye className="w-3 h-3" /> View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tips for instructors */}
        <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-3">Instructor Tips</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              "Keep your course content updated with the latest industry practices",
              "Respond to student questions within 24 hours for better ratings",
              "Add detailed subtitles and captions to improve accessibility",
              "Use real-world examples and projects to make learning practical",
            ].map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
