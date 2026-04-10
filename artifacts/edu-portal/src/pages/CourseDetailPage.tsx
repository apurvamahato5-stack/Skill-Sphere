import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetCourse, useListReviews, useEnrollCourse, useAddToWishlist,
  useRemoveFromWishlist, useGetWishlist, useCreateReview, getListReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Star, Clock, Users, BookOpen, Award, Play, Download, Heart, CheckCircle,
  Globe, BarChart2, Lock, Send,
} from "lucide-react";

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-4 h-4 ${s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
      ))}
    </div>
  );
}

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const id = Number(courseId);
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const { data: course, isLoading } = useGetCourse(id, { query: { enabled: !!id } });
  const { data: reviews } = useListReviews(id, { query: { enabled: !!id } });
  const { data: wishlist } = useGetWishlist({ query: { enabled: isAuthenticated } });
  const isWishlisted = wishlist?.some((c: any) => c.id === id);

  const enrollMutation = useEnrollCourse({
    mutation: {
      onSuccess: () => {
        toast({ title: "Enrolled!", description: "You can now start learning" });
      },
      onError: (err: any) => {
        toast({ title: "Enrollment failed", description: err?.response?.data?.message, variant: "destructive" });
      },
    },
  });

  const addWishlist = useAddToWishlist({ mutation: { onSuccess: () => toast({ title: "Added to wishlist" }) } });
  const removeWishlist = useRemoveFromWishlist({ mutation: { onSuccess: () => toast({ title: "Removed from wishlist" }) } });

  const userAlreadyReviewed = reviews?.some((r: any) => r.userId === user?.id);

  const reviewMutation = useCreateReview({
    mutation: {
      onSuccess: () => {
        toast({ title: "Review submitted!", description: "Thanks for your feedback." });
        setReviewRating(0);
        setReviewText("");
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey(id) });
      },
      onError: (err: any) => {
        toast({ title: "Failed to submit review", description: err?.response?.data?.message, variant: "destructive" });
      },
    },
  });

  const handleSubmitReview = () => {
    if (!reviewRating) { toast({ title: "Please select a rating", variant: "destructive" }); return; }
    if (!reviewText.trim()) { toast({ title: "Please write a comment", variant: "destructive" }); return; }
    reviewMutation.mutate({ courseId: id, data: { rating: reviewRating, comment: reviewText.trim() } });
  };

  const handleEnroll = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (course?.price === 0) {
      enrollMutation.mutate({ courseId: id });
    } else {
      navigate(`/payment/${id}`);
    }
  };

  const toggleWishlist = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (isWishlisted) removeWishlist.mutate({ courseId: id });
    else addWishlist.mutate({ courseId: id });
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-48" />
          </div>
          <div><Skeleton className="h-96 w-full rounded-xl" /></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return <div className="text-center py-20 text-muted-foreground">Course not found</div>;
  }

  const isEnrolled = !!course.userEnrollment;
  const avgRating = reviews?.length
    ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 to-primary/90 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/20">
                  {course.categoryName}
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/20 capitalize">
                  {course.level}
                </Badge>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-3 leading-tight">{course.title}</h1>
              <p className="text-white/80 mb-4 text-sm leading-relaxed max-w-2xl">{course.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                <div className="flex items-center gap-1">
                  <StarDisplay rating={avgRating} />
                  <span className="font-bold">{avgRating.toFixed(1)}</span>
                  <span className="text-white/60">({reviews?.length || 0} reviews)</span>
                </div>
                <span className="flex items-center gap-1"><Users className="w-4 h-4" />{course.enrollmentCount.toLocaleString()} students</span>
                <span className="flex items-center gap-1"><Globe className="w-4 h-4" />{course.language}</span>
                {course.duration && <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{course.duration}</span>}
              </div>

              <p className="text-sm text-white/70">
                Created by <span className="text-white font-semibold">{course.instructorName}</span>
              </p>
            </div>

            {/* Sticky card — hidden on mobile, shown in sidebar on desktop */}
            <div className="hidden lg:block">
              <EnrollCard
                course={course}
                isEnrolled={isEnrolled}
                isWishlisted={!!isWishlisted}
                onEnroll={handleEnroll}
                onWishlist={toggleWishlist}
                enrollLoading={enrollMutation.isPending}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile enroll button */}
      <div className="lg:hidden sticky bottom-0 bg-card border-t border-border p-4 z-40">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="text-xl font-bold">
              {course.price === 0 ? "Free" : `₹${course.price.toLocaleString()}`}
            </span>
            {course.originalPrice && course.originalPrice > course.price && (
              <span className="text-sm text-muted-foreground line-through ml-2">₹{course.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <Button onClick={handleEnroll} disabled={enrollMutation.isPending} size="sm" className={isEnrolled ? "bg-green-600 hover:bg-green-700" : ""}>
            {isEnrolled ? "Continue Learning" : course.price === 0 ? "Enroll Free" : "Buy Now"}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview">
              <TabsList className="mb-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews?.length || 0})</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                {/* What you'll learn */}
                {course.whatYouLearn?.length > 0 && (
                  <div className="bg-card border border-card-border rounded-xl p-6">
                    <h3 className="font-bold text-lg mb-4">What You'll Learn</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {course.whatYouLearn.map((point: string, i: number) => (
                        <div key={i} className="flex gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Requirements */}
                {course.requirements?.length > 0 && (
                  <div>
                    <h3 className="font-bold text-lg mb-3">Requirements</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      {course.requirements.map((req: string, i: number) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-foreground">•</span> {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { icon: BookOpen, label: "Lessons", value: course.lessonCount },
                    { icon: Clock, label: "Duration", value: course.duration || "Flexible" },
                    { icon: BarChart2, label: "Level", value: course.level, className: "capitalize" },
                    { icon: Award, label: "Certificate", value: "Yes" },
                  ].map(({ icon: Icon, label, value, className }) => (
                    <div key={label} className="bg-card border border-card-border rounded-xl p-4 text-center">
                      <Icon className="w-5 h-5 mx-auto mb-1 text-primary" />
                      <p className={`font-semibold text-sm ${className || ""}`}>{value}</p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="curriculum">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground mb-4">
                    {course.lessons?.length} lessons • {course.duration}
                  </p>
                  {course.lessons?.map((lesson: any, i: number) => (
                    <div key={lesson.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{lesson.title}</p>
                        {lesson.description && <p className="text-xs text-muted-foreground truncate">{lesson.description}</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-muted-foreground">{lesson.duration}min</span>
                        {lesson.isPreview ? (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Play className="w-3 h-3" /> Preview
                          </Badge>
                        ) : isEnrolled ? (
                          <Play className="w-4 h-4 text-primary" />
                        ) : (
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        )}
                        {lesson.resourceUrl && isEnrolled && (
                          <Download className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-6">
                {/* Write review form — enrolled students only */}
                {isAuthenticated && isEnrolled && !userAlreadyReviewed && (
                  <div className="border border-border rounded-xl p-5 bg-card">
                    <h4 className="font-semibold mb-4 flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400" />
                      Rate this Course
                    </h4>
                    {/* Star picker */}
                    <div className="flex gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setReviewHover(s)}
                          onMouseLeave={() => setReviewHover(0)}
                          onClick={() => setReviewRating(s)}
                          className="focus:outline-none"
                        >
                          <Star className={`w-8 h-8 transition-colors ${
                            s <= (reviewHover || reviewRating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/30 hover:text-amber-300"
                          }`} />
                        </button>
                      ))}
                      {reviewRating > 0 && (
                        <span className="ml-2 text-sm text-muted-foreground self-center">
                          {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][reviewRating]}
                        </span>
                      )}
                    </div>
                    <Textarea
                      placeholder="Share your experience with this course — what did you learn, what could be better?"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={3}
                      className="mb-3 resize-none"
                    />
                    <Button
                      size="sm"
                      onClick={handleSubmitReview}
                      disabled={reviewMutation.isPending || !reviewRating || !reviewText.trim()}
                      className="gap-2"
                    >
                      {reviewMutation.isPending ? (
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      ) : <Send className="w-3.5 h-3.5" />}
                      Submit Review
                    </Button>
                  </div>
                )}

                {userAlreadyReviewed && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-xl p-4 border border-border">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    You've already reviewed this course. Thank you!
                  </div>
                )}

                {!isAuthenticated && (
                  <div className="flex items-center justify-between border border-border rounded-xl p-4 bg-card text-sm">
                    <span className="text-muted-foreground">Enrolled students can leave a review</span>
                    <Button size="sm" variant="outline" onClick={() => navigate("/login")}>Sign in</Button>
                  </div>
                )}

                {/* Review list */}
                {!reviews?.length ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <Star className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>No reviews yet. Be the first to review!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review: any) => (
                      <div key={review.id} className="border border-border rounded-xl p-4 bg-card">
                        <div className="flex items-start gap-3">
                          <Avatar className="h-9 w-9 flex-shrink-0">
                            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-bold">
                              {review.userName?.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-semibold text-sm">{review.userName}</p>
                              <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                            </div>
                            <StarDisplay rating={review.rating} />
                            <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Desktop sidebar card */}
          <div className="hidden lg:block">
            <div className="sticky top-20">
              <EnrollCard
                course={course}
                isEnrolled={isEnrolled}
                isWishlisted={!!isWishlisted}
                onEnroll={handleEnroll}
                onWishlist={toggleWishlist}
                enrollLoading={enrollMutation.isPending}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EnrollCard({ course, isEnrolled, isWishlisted, onEnroll, onWishlist, enrollLoading }: any) {
  const [, navigate] = useLocation();
  const discount = course.originalPrice && course.originalPrice > course.price
    ? Math.round((1 - course.price / course.originalPrice) * 100)
    : null;

  return (
    <div className="bg-card border border-card-border rounded-xl shadow-lg overflow-hidden">
      <div className="p-6">
        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-3xl font-extrabold">
            {course.price === 0 ? "Free" : `₹${course.price.toLocaleString()}`}
          </span>
          {course.originalPrice && course.originalPrice > course.price && (
            <>
              <span className="text-muted-foreground line-through text-sm">₹{course.originalPrice.toLocaleString()}</span>
              {discount && <Badge className="bg-green-100 text-green-800 border-0">{discount}% off</Badge>}
            </>
          )}
        </div>

        <Button
          className={`w-full mb-3 h-11 font-semibold ${isEnrolled ? "bg-green-600 hover:bg-green-700" : ""}`}
          onClick={isEnrolled ? () => navigate(`/learn/${course.id}`) : onEnroll}
          disabled={enrollLoading}
        >
          {isEnrolled ? "Continue Learning" : course.price === 0 ? "Enroll for Free" : "Buy Now"}
        </Button>

        {!isEnrolled && (
          <Button variant="outline" className="w-full mb-4 gap-2" onClick={onWishlist}>
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
            {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
          </Button>
        )}

        {course.price > 0 && !isEnrolled && (
          <p className="text-xs text-center text-muted-foreground mb-4">30-day money-back guarantee</p>
        )}

        <div className="space-y-2 text-sm">
          {[
            { icon: BookOpen, label: `${course.lessonCount} lessons` },
            { icon: Clock, label: course.duration || "Flexible pacing" },
            { icon: Globe, label: course.language },
            { icon: Award, label: "Certificate of completion" },
            { icon: Download, label: "Downloadable resources" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-muted-foreground">
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
            </div>
          ))}
        </div>

        {isEnrolled && course.userEnrollment && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Your progress</span>
              <span>{Math.round(course.userEnrollment.progress)}%</span>
            </div>
            <Progress value={course.userEnrollment.progress} className="h-2" />
            {course.userEnrollment.certificateIssued && (
              <div className="mt-3 flex items-center gap-2 text-green-600 text-sm">
                <Award className="w-4 h-4" />
                <span className="font-medium">Certificate Earned!</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
