import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Mail, Phone, MapPin, Clock, MessageSquare, Headphones,
  BookOpen, GraduationCap, Send, CheckCircle,
} from "lucide-react";

const contactInfo = [
  {
    icon: Mail,
    label: "Email Us",
    value: "support@edupportal.in",
    sub: "We reply within 24 hours",
    color: "text-blue-600",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    icon: Phone,
    label: "Call Us",
    value: "+91 80 4567 8900",
    sub: "Mon–Sat, 9 AM – 7 PM IST",
    color: "text-green-600",
    bg: "bg-green-50 dark:bg-green-900/20",
  },
  {
    icon: MapPin,
    label: "Our Office",
    value: "Koramangala, Bengaluru",
    sub: "Karnataka, India – 560034",
    color: "text-red-600",
    bg: "bg-red-50 dark:bg-red-900/20",
  },
  {
    icon: Clock,
    label: "Support Hours",
    value: "Mon – Sat",
    sub: "9:00 AM – 7:00 PM IST",
    color: "text-purple-600",
    bg: "bg-purple-50 dark:bg-purple-900/20",
  },
];

const topics = [
  { icon: BookOpen, label: "Course Support", desc: "Technical issues or content questions about a specific course" },
  { icon: GraduationCap, label: "Certificate Help", desc: "Download, verify, or troubleshoot your course certificates" },
  { icon: MessageSquare, label: "General Inquiry", desc: "Questions about pricing, plans, or platform features" },
  { icon: Headphones, label: "Instructor Support", desc: "Help for instructors with course creation and publishing" },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", topic: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSent(true);
    toast({ title: "Message sent!", description: "We'll get back to you within 24 hours." });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-primary/80 to-indigo-900 text-white py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mx-auto mb-5">
            <MessageSquare className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold mb-3">Get in Touch</h1>
          <p className="text-white/75 text-lg leading-relaxed">
            Have a question, suggestion, or need help? We're here for you. Our support team typically responds within one business day.
          </p>
        </div>
      </section>

      {/* Contact info cards */}
      <section className="py-12 px-4 bg-muted/30 border-b border-border">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {contactInfo.map(({ icon: Icon, label, value, sub, color, bg }) => (
            <div key={label} className="bg-card border border-border rounded-2xl p-5 shadow-sm text-center hover:shadow-md transition-shadow">
              <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className="font-semibold text-sm mb-0.5">{label}</p>
              <p className="text-sm font-medium">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main content */}
      <section className="py-14 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Left — topics */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h2 className="text-xl font-bold mb-1">How can we help?</h2>
              <p className="text-sm text-muted-foreground">Pick a topic or use the form to send us a message directly.</p>
            </div>
            {topics.map(({ icon: Icon, label, desc }) => (
              <button
                key={label}
                type="button"
                onClick={() => setForm((f) => ({ ...f, topic: label }))}
                className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border transition-all ${
                  form.topic === label
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-card hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  form.topic === label ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
                </div>
              </button>
            ))}

            {/* FAQ hint */}
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 text-sm">
              <p className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Quick Answers</p>
              <ul className="space-y-1 text-muted-foreground text-xs">
                <li>• Password: use the "Forgot Password" link on login</li>
                <li>• Certificate: complete 100% of the course lessons</li>
                <li>• Refunds: eligible within 7 days of purchase</li>
                <li>• Invoice: download from your billing settings</li>
              </ul>
            </div>
          </div>

          {/* Right — form */}
          <div className="lg:col-span-3">
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
              {sent ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground mb-6">Thanks for reaching out. We'll get back to you within 24 hours.</p>
                  <Button variant="outline" onClick={() => { setSent(false); setForm({ name: "", email: "", subject: "", message: "", topic: "" }); }}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="text-xl font-bold mb-1">Send Us a Message</h2>
                    <p className="text-sm text-muted-foreground">Fill out the form and we'll respond as quickly as possible.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="name">Full Name <span className="text-destructive">*</span></Label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="Rahul Sharma"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Email Address <span className="text-destructive">*</span></Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="rahul@example.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="topic">Topic</Label>
                    <select
                      id="topic"
                      name="topic"
                      value={form.topic}
                      onChange={handleChange}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Select a topic (optional)</option>
                      {topics.map((t) => <option key={t.label} value={t.label}>{t.label}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      name="subject"
                      placeholder="Brief description of your issue"
                      value={form.subject}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">Message <span className="text-destructive">*</span></Label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Describe your question or issue in detail..."
                      value={form.message}
                      onChange={handleChange}
                      rows={5}
                      required
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    {loading ? "Sending..." : "Send Message"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    By submitting this form, you agree to our Privacy Policy. We'll never share your data.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Map placeholder */}
      <section className="pb-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl overflow-hidden border border-border h-52 bg-gradient-to-br from-muted to-muted/50 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <MapPin className="w-8 h-8 text-primary" />
            <p className="font-semibold text-foreground">Edu-Portal HQ</p>
            <p className="text-sm">Koramangala 5th Block, Bengaluru – 560034, Karnataka, India</p>
          </div>
        </div>
      </section>
    </div>
  );
}
