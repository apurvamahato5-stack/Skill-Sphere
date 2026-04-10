import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  GraduationCap, Users, BookOpen, Award, Target, Heart,
  Lightbulb, Globe, TrendingUp, CheckCircle, Star, Zap,
} from "lucide-react";

const team = [
  { name: "Dr. Arjun Sharma", role: "Founder & CEO", bg: "from-blue-500 to-indigo-600", initials: "AS", bio: "IIT Delhi alumnus with 15+ years in EdTech and AI" },
  { name: "Priya Nair", role: "Head of Curriculum", bg: "from-purple-500 to-pink-600", initials: "PN", bio: "Former Google engineer passionate about CS education" },
  { name: "Rahul Mehta", role: "Chief Technology Officer", bg: "from-emerald-500 to-teal-600", initials: "RM", bio: "Full-stack architect and open-source contributor" },
  { name: "Ananya Singh", role: "Head of Learner Success", bg: "from-orange-500 to-amber-600", initials: "AS", bio: "Learning psychologist with a focus on outcomes-based education" },
];

const stats = [
  { icon: Users, label: "Students Enrolled", value: "50,000+", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  { icon: BookOpen, label: "Courses Available", value: "200+", color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
  { icon: Award, label: "Certificates Issued", value: "12,000+", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  { icon: Globe, label: "Countries Reached", value: "42+", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" },
];

const values = [
  { icon: Target, title: "Outcome-Focused", desc: "Every course is designed around real skills that translate to real jobs and real projects." },
  { icon: Heart, title: "Learner-First", desc: "We obsess over your success — flexible pacing, 24/7 access, and a supportive community." },
  { icon: Lightbulb, title: "Always Current", desc: "Curriculum updated regularly to reflect the latest industry tools, frameworks, and practices." },
  { icon: Zap, title: "Affordable Excellence", desc: "World-class education at Indian prices. Because knowledge shouldn't be gated by a bank account." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-primary/80 to-purple-900 text-white py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/30 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Star className="w-4 h-4 text-amber-400" />
            India's fastest-growing CS learning platform
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-5 leading-tight">
            We're on a Mission to<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-pink-300">
              Democratise Tech Education
            </span>
          </h1>
          <p className="text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
            Edu-Portal was founded in 2022 with a single belief — every student in India deserves access to world-class computer science education, regardless of where they live or what they can afford.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 px-4 bg-muted/30 border-b border-border">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="text-center bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <p className="text-3xl font-extrabold mb-1">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Edu-Portal started in a small Bengaluru apartment when our founder, Arjun, noticed a troubling pattern: brilliant engineering students from tier-2 and tier-3 colleges were struggling to land jobs — not because of lack of talent, but because of lack of structured, practical guidance.
              </p>
              <p>
                We launched with just 5 courses in C and Python. Within six months, 3,000 students had enrolled. Today we have over 200 courses spanning everything from Data Structures to Generative AI, with instructors from IITs, IIMs, top product companies, and Silicon Valley startups.
              </p>
              <p>
                Our platform is built entirely by engineers who were once learners themselves — and that perspective informs everything we build.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { year: "2022", event: "Founded in Bengaluru" },
              { year: "2023", event: "Crossed 10,000 students" },
              { year: "2024", event: "Launched 100+ CS courses" },
              { year: "2025", event: "50,000+ learners worldwide" },
            ].map(({ year, event }) => (
              <div key={year} className="bg-card border border-border rounded-xl p-5 shadow-sm">
                <p className="text-2xl font-extrabold text-primary mb-1">{year}</p>
                <p className="text-sm text-muted-foreground">{event}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-4 bg-muted/30 border-t border-b border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">What We Stand For</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Our values aren't just words on a wall — they drive every feature, every course, and every decision.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-card border border-border rounded-xl p-6 flex gap-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Meet the Team</h2>
            <p className="text-muted-foreground">The people building your future, one course at a time.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map(({ name, role, bg, initials, bio }) => (
              <div key={name} className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${bg} flex items-center justify-center text-white text-xl font-bold mx-auto mb-4`}>
                  {initials}
                </div>
                <h3 className="font-bold mb-0.5">{name}</h3>
                <p className="text-xs text-primary font-medium mb-2">{role}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-16 px-4 bg-muted/30 border-t border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">Why Students Choose Edu-Portal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              "Industry-vetted curriculum updated every quarter",
              "Hands-on projects with real-world data sets",
              "Verified certificates recognised by 200+ companies",
              "1-on-1 doubt resolution within 24 hours",
              "Lifetime access — learn at your own pace",
              "Indian payment methods: UPI, EMI, Net Banking",
              "Content in English with Hindi subtitles",
              "Active alumni network of 50,000+ professionals",
            ].map((point) => (
              <div key={point} className="flex items-start gap-3 text-sm">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <GraduationCap className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-3">Ready to Level Up?</h2>
          <p className="text-muted-foreground mb-8">Join 50,000+ students already learning on Edu-Portal. Start for free today.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/courses">
              <Button size="lg" className="px-8">Explore Courses</Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline" className="px-8">Create Free Account</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
