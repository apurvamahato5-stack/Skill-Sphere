import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Eye, EyeOff, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (data: any) => {
        login(data.token, data.user);
        toast({ title: "Welcome back!", description: `Hello, ${data.user.name}` });
        if (data.user.role === "admin") navigate("/admin");
        else if (data.user.role === "instructor") navigate("/instructor/dashboard");
        else navigate("/dashboard");
      },
      onError: (err: any) => {
        setError(err?.response?.data?.message || "Invalid email or password");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    loginMutation.mutate({ data: { email, password } });
  };

  const fillDemo = (role: string) => {
    if (role === "student") { setEmail("ankit@student.com"); setPassword("password"); }
    else if (role === "instructor") { setEmail("rajesh@edupportal.com"); setPassword("password"); }
    else { setEmail("admin@edupportal.com"); setPassword("password"); }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary to-accent items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold mb-4">Welcome back to Edu-Portal</h1>
          <p className="text-white/80 text-lg">
            Continue your learning journey and unlock your potential in computer science.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4 text-center">
            {[["50K+", "Students"], ["200+", "Courses"], ["4.8", "Rating"]].map(([val, label]) => (
              <div key={label} className="bg-white/10 rounded-xl p-4">
                <p className="text-2xl font-bold">{val}</p>
                <p className="text-white/70 text-sm">{label}</p>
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

          <h2 className="text-2xl font-bold mb-1">Sign in to your account</h2>
          <p className="text-muted-foreground mb-6 text-sm">
            Don't have an account?{" "}
            <Link href="/signup" className="text-primary font-medium hover:underline">Sign up free</Link>
          </p>

          {/* Demo accounts */}
          <div className="mb-6 p-4 rounded-xl bg-muted/50 border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Quick demo login:</p>
            <div className="flex gap-2 flex-wrap">
              {["student", "instructor", "admin"].map((role) => (
                <Button key={role} variant="secondary" size="sm" className="text-xs h-7 capitalize" onClick={() => fillDemo(role)}>
                  {role}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Password: <code className="bg-background px-1 rounded">password</code></p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="Enter your password"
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

            <Button type="submit" className="w-full h-11" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
