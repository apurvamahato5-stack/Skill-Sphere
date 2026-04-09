import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useSignup } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Eye, EyeOff, AlertCircle, BookOpen, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "student" | "instructor";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [role, setRole] = useState<Role>("student");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const signupMutation = useSignup({
    mutation: {
      onSuccess: (data: any) => {
        login(data.token, data.user);
        toast({ title: "Account created!", description: `Welcome to Edu-Portal, ${data.user.name}!` });
        if (data.user.role === "instructor") navigate("/instructor/dashboard");
        else navigate("/dashboard");
      },
      onError: (err: any) => {
        setError(err?.response?.data?.message || "Failed to create account. Please try again.");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) { setError("All fields are required"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    signupMutation.mutate({ data: { name, email, password, role } });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-accent to-primary items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold mb-4">Begin Your Learning Journey</h1>
          <p className="text-white/80 text-lg">
            Join 50,000+ students mastering computer science on India's best EdTech platform.
          </p>
          <div className="mt-10 space-y-3 text-left">
            {[
              "Access 200+ structured CS courses",
              "Learn from IIT/IISc professors",
              "Get industry-recognized certificates",
              "Hindi & English support",
              "Affordable pricing with EMI options",
            ].map((point) => (
              <div key={point} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs font-bold">✓</span>
                </div>
                <p className="text-white/90 text-sm">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <GraduationCap className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg text-primary">Edu-Portal</span>
          </div>

          <h2 className="text-2xl font-bold mb-1">Create your account</h2>
          <p className="text-muted-foreground mb-6 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>

          {/* Role selector */}
          <div className="mb-6">
            <Label className="mb-2 block">I want to join as</Label>
            <div className="grid grid-cols-2 gap-3">
              {([
                { val: "student", label: "Student", desc: "Learn new skills", icon: BookOpen },
                { val: "instructor", label: "Instructor", desc: "Teach and earn", icon: Presentation },
              ] as { val: Role; label: string; desc: string; icon: any }[]).map(({ val, label, desc, icon: Icon }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRole(val)}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    role === val
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/40"
                  )}
                >
                  <Icon className={cn("w-5 h-5 mb-1", role === val ? "text-primary" : "text-muted-foreground")} />
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Kumar"
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" className="w-full h-11" disabled={signupMutation.isPending}>
              {signupMutation.isPending ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-4">
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
