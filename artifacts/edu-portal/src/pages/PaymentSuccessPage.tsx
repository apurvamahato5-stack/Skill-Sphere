import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle, ArrowRight, BookOpen } from "lucide-react";

export default function PaymentSuccessPage() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
        <p className="text-muted-foreground mb-6">
          You are now enrolled in the course. Start learning right away and unlock your potential!
        </p>
        <div className="bg-card border border-card-border rounded-xl p-4 mb-6 text-sm text-left space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status</span>
            <span className="text-green-600 font-semibold">Confirmed</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Receipt</span>
            <span className="font-mono text-xs">EPMT{Math.random().toString().slice(2, 10).toUpperCase()}</span>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate("/dashboard")} className="gap-2">
            <BookOpen className="w-4 h-4" />
            Go to Dashboard
          </Button>
          <Button variant="outline" onClick={() => navigate("/courses")} className="gap-2">
            Explore More Courses
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
