import { Link } from "wouter";
import { Star, Clock, Users, BookOpen, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  course: {
    id: number;
    title: string;
    description: string;
    price: number;
    originalPrice?: number | null;
    thumbnail?: string | null;
    level: string;
    language: string;
    duration?: string | null;
    categoryName: string;
    instructorName: string;
    rating: number;
    reviewCount: number;
    enrollmentCount: number;
    lessonCount: number;
    tags: string[];
  };
  onWishlist?: (id: number) => void;
  isWishlisted?: boolean;
  compact?: boolean;
}

const levelColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  intermediate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  advanced: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const categoryColors: Record<string, string> = {
  "Programming Languages": "from-blue-500 to-indigo-600",
  "Data Science & AI": "from-purple-500 to-pink-600",
  "Computer Science": "from-emerald-500 to-teal-600",
  "Web Development": "from-orange-500 to-amber-600",
  "Cybersecurity": "from-red-500 to-rose-600",
  "Cloud & DevOps": "from-sky-500 to-cyan-600",
  "Mobile Development": "from-violet-500 to-purple-600",
  "Mathematics": "from-indigo-500 to-blue-600",
};

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "w-3.5 h-3.5",
              star <= Math.round(rating)
                ? "text-amber-400 fill-amber-400"
                : "text-muted-foreground/30"
            )}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{rating.toFixed(1)}</span>
      <span className="text-xs text-muted-foreground">({count})</span>
    </div>
  );
}

export function CourseCard({ course, onWishlist, isWishlisted, compact }: CourseCardProps) {
  const gradient = categoryColors[course.categoryName] || "from-primary to-accent";
  const discount = course.originalPrice && course.originalPrice > course.price
    ? Math.round((1 - course.price / course.originalPrice) * 100)
    : null;

  return (
    <div className="group relative flex flex-col bg-card border border-card-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
      {/* Thumbnail */}
      <Link href={`/courses/${course.id}`} className="block">
        <div className={cn("h-44 bg-gradient-to-br flex items-center justify-center relative", gradient)}>
          <div className="text-center text-white p-4">
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-90" />
            <p className="text-sm font-semibold opacity-90 line-clamp-2">{course.title}</p>
          </div>
          {discount && (
            <div className="absolute top-3 left-3 bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-md">
              {discount}% OFF
            </div>
          )}
        </div>
      </Link>

      {/* Wishlist button */}
      {onWishlist && (
        <button
          onClick={() => onWishlist(course.id)}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 dark:bg-card/90 rounded-full flex items-center justify-center shadow-sm hover:bg-white dark:hover:bg-card transition-colors"
        >
          <Heart className={cn("w-4 h-4", isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
        </button>
      )}

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant="secondary" className="text-xs capitalize">{course.categoryName}</Badge>
          <Badge className={cn("text-xs capitalize border-0", levelColors[course.level])}>{course.level}</Badge>
        </div>

        <Link href={`/courses/${course.id}`}>
          <h3 className="font-semibold text-sm leading-snug mb-1 line-clamp-2 hover:text-primary transition-colors">
            {course.title}
          </h3>
        </Link>

        {!compact && (
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{course.description}</p>
        )}

        <p className="text-xs text-muted-foreground mb-3">by {course.instructorName}</p>

        <StarRating rating={course.rating} count={course.reviewCount} />

        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{course.enrollmentCount.toLocaleString()}</span>
          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.lessonCount} lessons</span>
          {course.duration && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.duration}</span>}
        </div>

        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-foreground">
              {course.price === 0 ? "Free" : `₹${course.price.toLocaleString()}`}
            </span>
            {course.originalPrice && course.originalPrice > course.price && (
              <span className="text-xs text-muted-foreground line-through">₹{course.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <Link href={`/courses/${course.id}`}>
            <Button size="sm" variant="outline" className="text-xs h-7">View</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
