import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetCourse, useListLessons, useUpdateProgress } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Play, Lock, Award, ArrowLeft, BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LearningPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const id = Number(courseId);
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [activeLesson, setActiveLesson] = useState(0);

  const { data: course, isLoading } = useGetCourse(id, { query: { enabled: !!id } });
  const { data: lessons } = useListLessons(id, { query: { enabled: !!id } });

  const updateProgress = useUpdateProgress({
    mutation: {
      onSuccess: () => toast({ title: "Progress saved!" }),
    },
  });

  if (!isAuthenticated) { navigate("/login"); return null; }

  const isEnrolled = !!course?.userEnrollment;
  const enrollment = course?.userEnrollment;
  const completedLessons: number[] = enrollment?.completedLessons || [];
  const currentLesson = lessons?.[activeLesson];

  const markComplete = () => {
    if (!currentLesson) return;
    updateProgress.mutate({
      courseId: id,
      data: { lessonId: currentLesson.id, completed: true },
    });
  };

  if (!course || !lessons) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!isEnrolled) {
    navigate(`/courses/${id}`);
    return null;
  }

  const progress = enrollment?.progress || 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-medium truncate max-w-[200px] sm:max-w-sm">{course.title}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground hidden sm:block">{Math.round(progress)}% complete</span>
          <Progress value={progress} className="w-24 h-2 hidden sm:block" />
          {enrollment?.certificateIssued && (
            <Badge className="bg-green-100 text-green-800 border-0 gap-1 text-xs">
              <Award className="w-3 h-3" /> Certified
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Video area */}
        <div className="flex-1 flex flex-col">
          {/* Video player */}
          <div className="bg-black aspect-video w-full">
            {currentLesson?.videoUrl ? (
              <iframe
                src={currentLesson.videoUrl}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/50">
                <div className="text-center">
                  <Play className="w-16 h-16 mx-auto mb-3 opacity-30" />
                  <p>Video content will appear here</p>
                </div>
              </div>
            )}
          </div>

          {/* Lesson info */}
          <div className="p-6 bg-background border-b border-border">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h2 className="text-xl font-bold mb-1">{currentLesson?.title}</h2>
                {currentLesson?.description && (
                  <p className="text-muted-foreground text-sm">{currentLesson.description}</p>
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={activeLesson === 0}
                  onClick={() => setActiveLesson(a => a - 1)}
                  className="gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </Button>
                {completedLessons.includes(currentLesson?.id || 0) ? (
                  <Button size="sm" variant="outline" className="gap-1 text-green-600 border-green-200">
                    <CheckCircle className="w-4 h-4" /> Completed
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={markComplete}
                    disabled={updateProgress.isPending}
                    className="gap-1"
                  >
                    <CheckCircle className="w-4 h-4" /> Mark Done
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={activeLesson === (lessons?.length || 0) - 1}
                  onClick={() => setActiveLesson(a => a + 1)}
                  className="gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Lesson list */}
        <div className="hidden lg:flex w-80 flex-shrink-0 flex-col border-l border-border bg-card overflow-y-auto">
          <div className="p-4 border-b border-border">
            <h3 className="font-semibold text-sm mb-2">Course Content</h3>
            <div className="flex items-center gap-2">
              <Progress value={progress} className="flex-1 h-1.5" />
              <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {lessons?.map((lesson: any, i: number) => {
              const isCompleted = completedLessons.includes(lesson.id);
              const isActive = i === activeLesson;
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(i)}
                  className={cn(
                    "w-full flex items-start gap-3 p-4 border-b border-border text-left transition-colors",
                    isActive ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/50"
                  )}
                >
                  <div className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                    isCompleted ? "bg-green-100 text-green-600" : isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-xs font-medium leading-snug", isActive && "text-primary")}>{lesson.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{lesson.duration}min</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
