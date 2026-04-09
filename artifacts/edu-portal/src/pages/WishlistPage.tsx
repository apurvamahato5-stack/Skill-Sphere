import { useGetWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { CourseCard } from "@/components/CourseCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Heart, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: wishlist, isLoading } = useGetWishlist({ query: { enabled: isAuthenticated } });
  const removeWishlist = useRemoveFromWishlist({
    mutation: { onSuccess: () => toast({ title: "Removed from wishlist" }) },
  });

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <Heart className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold">My Wishlist</h1>
          </div>
          <p className="text-muted-foreground">{wishlist?.length || 0} courses saved</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : !wishlist?.length ? (
          <div className="text-center py-20">
            <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-6">Save courses you're interested in for later</p>
            <Button onClick={() => navigate("/courses")}>
              <BookOpen className="w-4 h-4 mr-2" />
              Browse Courses
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map((course: any) => (
              <CourseCard
                key={course.id}
                course={course}
                onWishlist={(id) => removeWishlist.mutate({ courseId: id })}
                isWishlisted={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
