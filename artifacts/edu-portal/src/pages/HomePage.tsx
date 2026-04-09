import { useState } from "react";
import { useLocation } from "wouter";
import { useListFeaturedCourses, useListCategories } from "@workspace/api-client-react";
import { CourseCard } from "@/components/CourseCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  GraduationCap, Search, ArrowRight, Users, BookOpen, Award, Star,
  Code2, Brain, Cpu, Globe, Shield, Cloud, Smartphone, Calculator, TrendingUp, Zap,
} from "lucide-react";

const categoryIcons: Record<string, any> = {
  "programming-languages": Code2,
  "data-science-ai": Brain,
  "computer-science": Cpu,
  "web-development": Globe,
  "cybersecurity": Shield,
  "cloud-devops": Cloud,
  "mobile-development": Smartphone,
  "mathematics": Calculator,
};

const stats = [
  { label: "Learners Enrolled", value: "50,000+", icon: Users },
  { label: "Expert Courses", value: "200+", icon: BookOpen },
  { label: "Certified Students", value: "15,000+", icon: Award },
  { label: "Avg Rating", value: "4.8", icon: Star },
];

const testimonials = [
  {
    name: "Rahul Singh",
    role: "Software Engineer at Infosys",
    text: "The DSA course completely transformed my interview preparation. Got placed at Infosys with a 70% salary hike!",
    rating: 5,
    initials: "RS",
  },
  {
    name: "Prachi Mehta",
    role: "Data Scientist at Wipro",
    text: "Prof. Priya Sharma's AI/ML course is world-class. Real projects and industry-relevant content made all the difference.",
    rating: 5,
    initials: "PM",
  },
  {
    name: "Amit Joshi",
    role: "Backend Developer at TCS",
    text: "Learned Java and Spring Boot from scratch and landed my dream job. The Hindi-English explanations are fantastic!",
    rating: 5,
    initials: "AJ",
  },
];

function SkeletonCard() {
  return (
    <div className="bg-card border border-card-border rounded-xl overflow-hidden">
      <Skeleton className="h-44 w-full" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex justify-between mt-3 pt-3 border-t border-border">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-7 w-16" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();
  const { data: featuredCourses, isLoading: coursesLoading } = useListFeaturedCourses();
  const { data: categories, isLoading: catsLoading } = useListCategories();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) navigate(`/courses?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10 py-20 px-4">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
            <Zap className="w-3 h-3 mr-1" />
            India's Premier CS Learning Platform
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            Master Computer Science,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Launch Your Career
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            From C programming to AI & ML — learn from India's top instructors with structured courses,
            hands-on projects, and industry-recognized certificates.
          </p>
          <form onSubmit={handleSearch} className="flex gap-3 max-w-xl mx-auto mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses (e.g., Python, DSA, AI...)"
                className="pl-10 h-12 text-base"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-6">
              Search
            </Button>
          </form>
          <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
            <span>Popular:</span>
            {["Python", "DSA", "AI & ML", "Java", "Cloud Computing"].map((term) => (
              <button
                key={term}
                onClick={() => navigate(`/courses?search=${term}`)}
                className="text-primary hover:underline"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="flex justify-center mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-1">Browse by Category</h2>
              <p className="text-muted-foreground">Find courses that match your learning goals</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {catsLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))
              : categories?.map((cat) => {
                  const Icon = categoryIcons[cat.slug] || BookOpen;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => navigate(`/courses?category=${cat.slug}`)}
                      className="group flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all text-center"
                    >
                      <div className="w-10 h-10 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold line-clamp-1">{cat.name}</p>
                        <p className="text-xs text-muted-foreground">{cat.courseCount} courses</p>
                      </div>
                    </button>
                  );
                })}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5 text-primary" />
                <Badge variant="secondary">Featured</Badge>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold">Popular Courses</h2>
              <p className="text-muted-foreground mt-1">Handpicked by our instructors for you</p>
            </div>
            <Button variant="outline" onClick={() => navigate("/courses")} className="hidden sm:flex gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {coursesLoading
              ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredCourses?.slice(0, 8).map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" onClick={() => navigate("/courses")} className="gap-1">
              View All Courses <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Why Learn on Edu-Portal?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Designed specifically for Indian CS students and professionals
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                icon: GraduationCap,
                title: "Expert Instructors",
                desc: "Learn from IIT/IISc professors and industry veterans with decades of experience.",
              },
              {
                icon: Award,
                title: "Certificates That Matter",
                desc: "Get industry-recognized certificates to showcase on LinkedIn and job applications.",
              },
              {
                icon: BookOpen,
                title: "Hindi + English Content",
                desc: "Bilingual courses ensure no language barrier in your learning journey.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6 rounded-xl border border-border bg-card">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Student Success Stories</h2>
            <p className="text-muted-foreground">Join thousands of successful learners</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-card rounded-xl p-6 border border-card-border shadow-sm">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary to-accent text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Start Learning Today</h2>
          <p className="text-lg text-white/80 mb-8">
            Join 50,000+ students who have already transformed their careers with Edu-Portal.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate("/signup")}
            className="font-semibold px-8"
          >
            Get Started Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-border bg-card">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-primary">
            <GraduationCap className="w-5 h-5" />
            <span>Edu-Portal</span>
          </div>
          <p className="text-sm text-muted-foreground text-center">
            India's trusted platform for computer science education. Helping students build careers in tech.
          </p>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <button onClick={() => navigate("/courses")} className="hover:text-foreground">Courses</button>
            <button onClick={() => navigate("/login")} className="hover:text-foreground">Login</button>
            <button onClick={() => navigate("/signup")} className="hover:text-foreground">Sign Up</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
