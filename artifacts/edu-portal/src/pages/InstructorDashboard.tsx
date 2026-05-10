import { useState } from "react";
import { useLocation } from "wouter";
import {
  useGetInstructorCourses,
  useCreateCourse,
  useListCategories,
  getGetInstructorCoursesQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen, Users, DollarSign, Star, Plus, Eye, TrendingUp, Clock,
} from "lucide-react";

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);

  const { data: myCourses = [], isLoading } = useGetInstructorCourses();
  const { data: categories = [] } = useListCategories();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    level: "beginner" as "beginner" | "intermediate" | "advanced",
    categoryId: "",
    language: "English",
    duration: "",
  });

  const createCourse = useCreateCourse({
    mutation: {
      onSuccess: () => {
        toast({ title: "Course created!", description: "Your course has been saved as a draft." });
        queryClient.invalidateQueries({ queryKey: getGetInstructorCoursesQueryKey() });
        setShowCreate(false);
        setForm({ title: "", description: "", price: "", level: "beginner", categoryId: "", language: "English", duration: "" });
      },
      onError: () => toast({ title: "Error", description: "Failed to create course.", variant: "destructive" }),
    },
  });

  const totalStudents = myCourses.reduce((sum, c: any) => sum + (c.enrollmentCount || 0), 0);
  const totalRevenue = myCourses.reduce((sum, c: any) => sum + (c.enrollmentCount * (c.price || 0) * 0.7), 0);
  const avgRating = myCourses.length
    ? myCourses.reduce((s, c: any) => s + (c.rating || 0), 0) / myCourses.length
    : 0;
  const publishedCount = myCourses.filter((c: any) => c.isPublished).length;

  const stats = [
    { label: "My Courses", value: myCourses.length, icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Total Students", value: totalStudents, icon: Users, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Est. Revenue", value: `₹${Math.round(totalRevenue).toLocaleString("en-IN")}`, icon: DollarSign, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { label: "Avg Rating", value: avgRating > 0 ? avgRating.toFixed(1) : "—", icon: Star, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  ];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.description || !form.categoryId) return;
    createCourse.mutate({
      data: {
        title: form.title,
        description: form.description,
        price: Number(form.price) || 0,
        level: form.level,
        categoryId: Number(form.categoryId),
        language: form.language,
        duration: form.duration || "Self-paced",
        whatYouLearn: [],
        requirements: [],
        tags: [],
      },
    });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-1">Instructor Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name?.split(" ").slice(-1)[0]}! You have {publishedCount} published course{publishedCount !== 1 ? "s" : ""}.</p>
          </div>
          <Button onClick={() => setShowCreate(true)} className="gap-2">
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
            <span className="text-sm text-muted-foreground">{myCourses.length} total</span>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
            </div>
          ) : !myCourses.length ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-semibold mb-2">No courses yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Create your first course and start teaching</p>
              <Button onClick={() => setShowCreate(true)} className="gap-2">
                <Plus className="w-4 h-4" /> Create Your First Course
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {(myCourses as any[]).map((course) => (
                <div key={course.id} className="bg-card border border-card-border rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="font-semibold text-sm">{course.title}</h3>
                        <Badge
                          variant="secondary"
                          className={course.isPublished
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-0"}
                        >
                          {course.isPublished ? "Published" : "Draft"}
                        </Badge>
                        <Badge variant="secondary" className="text-xs border-0">{course.categoryName}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" />
                          {course.enrollmentCount} student{course.enrollmentCount !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5" />
                          {course.rating > 0 ? course.rating.toFixed(1) : "No ratings yet"}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5" />
                          {course.price === 0 ? "Free" : `₹${course.price.toLocaleString("en-IN")}`}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          {course.lessonCount} lesson{course.lessonCount !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1.5 capitalize">
                          <TrendingUp className="w-3.5 h-3.5" />
                          {course.level}
                        </span>
                      </div>
                      {course.enrollmentCount > 0 && (
                        <p className="text-xs text-muted-foreground mt-1.5">
                          Est. earnings: ₹{Math.round(course.enrollmentCount * course.price * 0.7).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/courses/${course.id}`)}
                      className="gap-1.5 flex-shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="bg-gradient-to-r from-primary/5 to-accent/5 border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-3">Instructor Tips</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              "Keep your course content updated with the latest industry practices",
              "Respond to student questions within 24 hours for better ratings",
              "Add detailed subtitles and captions to improve accessibility",
              "Use real-world projects and examples to make learning practical",
            ].map((tip) => (
              <li key={tip} className="flex gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Create Course Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="course-title">Course Title *</Label>
              <Input
                id="course-title"
                placeholder="e.g. Python for Beginners"
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="course-desc">Description *</Label>
              <textarea
                id="course-desc"
                className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="What will students learn in this course?"
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm(f => ({ ...f, categoryId: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {(categories as any[]).map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Level *</Label>
                <Select value={form.level} onValueChange={(v: any) => setForm(f => ({ ...f, level: v }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="course-price">Price (₹)</Label>
                <Input
                  id="course-price"
                  type="number"
                  min="0"
                  placeholder="0 for free"
                  value={form.price}
                  onChange={(e) => setForm(f => ({ ...f, price: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="course-duration">Duration</Label>
                <Input
                  id="course-duration"
                  placeholder="e.g. 10 hours"
                  value={form.duration}
                  onChange={(e) => setForm(f => ({ ...f, duration: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter className="mt-2">
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit" disabled={createCourse.isPending || !form.title || !form.description || !form.categoryId}>
                {createCourse.isPending ? "Creating..." : "Create Course"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
