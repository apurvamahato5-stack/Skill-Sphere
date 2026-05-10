import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetCourse, useListLessons, useUpdateProgress,
  useListQuizzes, useSubmitQuiz,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  CheckCircle, Play, Award, ArrowLeft, ChevronLeft, ChevronRight,
  BookOpen, ClipboardList, Trophy, Clock, FileText, Lock,
  RotateCcw, AlertCircle, Star, PartyPopper,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Confetti particle ───────────────────────────────── */
function ConfettiPiece({ style }: { style: React.CSSProperties }) {
  return <div className="absolute w-2 h-3 rounded-sm opacity-90" style={style} />;
}

function Confetti() {
  const colors = ["#7c3aed","#10b981","#f59e0b","#ef4444","#3b82f6","#ec4899","#14b8a6"];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    duration: `${2.5 + Math.random() * 2}s`,
    rotate: `${Math.random() * 360}deg`,
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p) => (
        <ConfettiPiece
          key={p.id}
          style={{
            backgroundColor: p.color,
            left: p.left,
            top: "-12px",
            transform: `rotate(${p.rotate})`,
            animation: `confettiFall ${p.duration} ${p.delay} ease-in forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confettiFall {
          0%   { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/* ─── Course Completion Modal ─────────────────────────── */
function CourseCompleteModal({
  courseTitle,
  enrollmentId,
  onClose,
}: {
  courseTitle: string;
  enrollmentId: number;
  onClose: () => void;
}) {
  const [, navigate] = useLocation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <Confetti />
      <div className="relative bg-card rounded-3xl shadow-2xl border border-border max-w-md w-full overflow-hidden">
        {/* Gradient header */}
        <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 px-8 pt-10 pb-12 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            {[...Array(6)].map((_, i) => (
              <Star key={i} className="absolute w-8 h-8 text-white"
                style={{ top: `${10 + (i * 15) % 80}%`, left: `${5 + (i * 17) % 90}%`, opacity: 0.4 }} />
            ))}
          </div>
          {/* Pulsing trophy */}
          <div className="relative inline-flex">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Trophy className="w-12 h-12 text-amber-300" />
            </div>
            <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-green-400 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold mb-1">Congratulations! 🎉</h2>
          <p className="text-white/80 text-sm">You've successfully completed</p>
          <p className="text-white font-bold text-lg mt-1 leading-tight">{courseTitle}</p>
        </div>

        {/* Certificate preview card */}
        <div className="mx-6 -mt-6 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-700/50 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-800/30 flex items-center justify-center flex-shrink-0">
              <Award className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="font-bold text-amber-800 dark:text-amber-300 text-sm">Certificate of Completion</p>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                Issued today · Shareable &amp; downloadable
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { icon: "📚", label: "All Lessons", sub: "Completed" },
              { icon: "🏆", label: "Certificate", sub: "Earned" },
              { icon: "⭐", label: "Achievement", sub: "Unlocked" },
            ].map(({ icon, label, sub }) => (
              <div key={label} className="bg-muted/50 rounded-xl p-3 border border-border">
                <div className="text-2xl mb-1">{icon}</div>
                <p className="text-xs font-semibold">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            ))}
          </div>

          <Button
            className="w-full h-12 font-bold gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg shadow-violet-500/30"
            onClick={() => navigate(`/certificate/${enrollmentId}`)}
          >
            <Award className="w-5 h-5" />
            View & Download Certificate
          </Button>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </Button>
            <Button variant="ghost" className="flex-1" onClick={onClose}>
              Keep Learning
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── helpers ─────────────────────────────────────────── */
function toEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  // Already an embed URL
  if (url.includes("youtube.com/embed/")) return url;
  // youtu.be short link
  const short = url.match(/youtu\.be\/([^?&]+)/);
  if (short) return `https://www.youtube.com/embed/${short[1]}`;
  // Standard watch URL
  const watch = url.match(/[?&]v=([^&]+)/);
  if (watch) return `https://www.youtube.com/embed/${watch[1]}`;
  return url;
}

/* ─── per-lesson assignments (no backend table needed) ── */
const ASSIGNMENTS: Record<string, { title: string; tasks: string[]; hint: string }> = {
  "Introduction to C Programming": {
    title: "Hello World & Compilation",
    tasks: [
      "Write a C program that prints 'Hello, World!' to the console.",
      "Modify it to also print your name and today's date.",
      "Compile the program using gcc and run it. Record any errors and how you fixed them.",
    ],
    hint: "Use #include <stdio.h> and the printf() function inside main().",
  },
  "Variables and Data Types": {
    title: "Variable Explorer",
    tasks: [
      "Declare variables of types int, float, char, and double, then print each with printf.",
      "Write a program that calculates the area of a circle given its radius (use float).",
      "Experiment: what happens if you assign 3.7 to an int? Print the result and explain.",
    ],
    hint: "Use the correct format specifiers: %d for int, %f for float, %c for char.",
  },
  "Control Flow: if, else, loops": {
    title: "FizzBuzz Challenge",
    tasks: [
      "Write a program that prints numbers 1–100. For multiples of 3 print 'Fizz', multiples of 5 print 'Buzz', and multiples of both print 'FizzBuzz'.",
      "Write a program using a while loop to find the sum of digits of a given number.",
      "Use a for loop to print the multiplication table (1–10) for a number entered by the user.",
    ],
    hint: "Use the modulus operator (%) to check divisibility.",
  },
  "Functions in C": {
    title: "Function Library",
    tasks: [
      "Write a recursive function to compute the factorial of a number.",
      "Create a function isPrime(int n) that returns 1 if n is prime, 0 otherwise.",
      "Build a simple calculator using functions: add, subtract, multiply, divide.",
    ],
    hint: "Remember to declare function prototypes before main() when needed.",
  },
  "Arrays and Strings": {
    title: "Array & String Manipulation",
    tasks: [
      "Write a program to find the maximum and minimum element in an array of 10 integers.",
      "Implement a function that reverses a string without using any library functions.",
      "Write a program to count the frequency of each character in a given string.",
    ],
    hint: "Strings in C are char arrays terminated with '\\0'. Use strlen() from <string.h>.",
  },
  "Pointers and Memory Management": {
    title: "Pointer Practice",
    tasks: [
      "Write a swap function that actually swaps two integers using pointers.",
      "Dynamically allocate an array of n integers using malloc(), fill it, and free it.",
      "Create a function that returns the longest string from an array of strings using pointers.",
    ],
    hint: "Always free() memory allocated with malloc() to avoid memory leaks.",
  },
  "Structures and File I/O": {
    title: "Student Record System",
    tasks: [
      "Define a Student struct with fields: name, rollNumber, marks[5].",
      "Write functions to: (a) add a student, (b) display all students, (c) calculate average marks.",
      "Save student records to a file and read them back on program start.",
    ],
    hint: "Use fopen(), fprintf(), fscanf(), and fclose() for file operations.",
  },
  "Getting Started with Python": {
    title: "Python Basics",
    tasks: [
      "Write a Python script that takes a user's name as input and prints a personalised greeting.",
      "Create a script that converts temperatures from Celsius to Fahrenheit and vice versa.",
      "List 5 differences between Python and any other language you know, with code examples.",
    ],
    hint: "Use input() to get user input and print() to display output.",
  },
  "Python Data Types and Variables": {
    title: "Data Type Explorer",
    tasks: [
      "Create variables of each type: int, float, str, bool, list, dict. Print type() for each.",
      "Write a program that uses a dictionary to store and retrieve student grades.",
      "Demonstrate type casting: convert a string '123' to int and float.",
    ],
    hint: "Python is dynamically typed — variables don't need type declarations.",
  },
  "Control Flow in Python": {
    title: "Pattern Generator",
    tasks: [
      "Print the following pattern using nested loops:\n  *\n  **\n  ***\n  ****\n  *****",
      "Write a program that finds all prime numbers up to 100 using a for loop.",
      "Implement a number guessing game using a while loop with a maximum of 7 attempts.",
    ],
    hint: "Python uses indentation (4 spaces) instead of braces for code blocks.",
  },
  "Functions and Modules": {
    title: "Utility Function Library",
    tasks: [
      "Write a module mymath.py with functions: factorial, fibonacci, is_palindrome.",
      "Import your module in another script and call all three functions with test inputs.",
      "Write a function with *args and **kwargs and demonstrate how they work.",
    ],
    hint: "Use 'import mymath' or 'from mymath import factorial' to use your module.",
  },
  "Object-Oriented Python": {
    title: "Bank Account OOP",
    tasks: [
      "Create a BankAccount class with attributes: owner, balance. Add methods: deposit(), withdraw(), get_balance().",
      "Add a SavingsAccount subclass with a minimum_balance attribute that prevents over-withdrawal.",
      "Add a __str__ method to print account details in a readable format.",
    ],
    hint: "Use super().__init__() in the subclass to call the parent constructor.",
  },
  "File Handling and Exceptions": {
    title: "Safe File Processor",
    tasks: [
      "Write a script that reads a text file, counts word frequency, and writes results to a new file.",
      "Handle FileNotFoundError, PermissionError using try/except blocks.",
      "Use the 'with' statement to ensure files are always properly closed.",
    ],
    hint: "Always use 'with open(filename) as f:' to automatically close files.",
  },
  "Libraries: NumPy & Pandas Intro": {
    title: "Data Analysis Mini-Project",
    tasks: [
      "Create a NumPy array of 20 random integers (0–100). Calculate mean, median, std deviation.",
      "Use Pandas to load any CSV file and display: shape, first 5 rows, column info.",
      "Plot a histogram of the NumPy array using matplotlib.pyplot.",
    ],
    hint: "Use np.random.randint(0, 100, 20) to generate random integers.",
  },
  "Introduction to Data Structures": {
    title: "Data Structure Comparison",
    tasks: [
      "Implement a simple array-based list and a Python list. Compare time taken for 10,000 append operations.",
      "Write a summary table comparing Array, Linked List, Stack, Queue on: access, insertion, deletion complexity.",
      "Implement a generic Node class that can be used for linked list, tree, or graph nodes.",
    ],
    hint: "Use Python's time module: import time; t = time.time() ... print(time.time() - t).",
  },
  "Arrays and Linked Lists": {
    title: "Linked List from Scratch",
    tasks: [
      "Implement a singly linked list with: insert_head(), insert_tail(), delete(), display().",
      "Implement reverse() for your linked list without using extra space.",
      "Detect if a linked list has a cycle using Floyd's two-pointer algorithm.",
    ],
    hint: "Use a 'slow' and 'fast' pointer for cycle detection — if they meet, there's a cycle.",
  },
  "Stacks and Queues": {
    title: "Stack & Queue Applications",
    tasks: [
      "Use a stack to check if a string has balanced brackets: (), [], {}.",
      "Implement a queue using two stacks. Analyse the time complexity.",
      "Write a program to evaluate a postfix expression (e.g., '5 3 + 2 *') using a stack.",
    ],
    hint: "A stack can be implemented using a Python list: use append() and pop().",
  },
  "Trees: Binary Trees and BST": {
    title: "BST Operations",
    tasks: [
      "Implement a BST with insert(), search(), and delete() methods.",
      "Write in-order, pre-order, and post-order traversal functions.",
      "Find the height of the BST and check if it's balanced.",
    ],
    hint: "In a BST, left child < parent < right child. Use recursion for traversals.",
  },
  "Heaps and Priority Queues": {
    title: "Priority Queue Implementation",
    tasks: [
      "Implement a min-heap from scratch with insert() and extract_min() operations.",
      "Use Python's heapq module to find the top 5 largest numbers from a list of 1000 random integers.",
      "Solve: Given a list of tasks with priorities, process them in priority order using a heap.",
    ],
    hint: "Python's heapq is a min-heap by default. To simulate a max-heap, negate the values.",
  },
  "Graph Algorithms": {
    title: "Graph Traversal & Shortest Path",
    tasks: [
      "Represent a graph as an adjacency list and implement BFS and DFS.",
      "Find the shortest path between two nodes using BFS in an unweighted graph.",
      "Implement Dijkstra's algorithm for a weighted graph and test it with at least 5 nodes.",
    ],
    hint: "Use a collections.deque for BFS (append/popleft) and a list as a stack for DFS.",
  },
  "Dynamic Programming": {
    title: "Classic DP Problems",
    tasks: [
      "Solve the 0/1 Knapsack problem using dynamic programming (bottom-up approach).",
      "Implement the Longest Common Subsequence (LCS) algorithm for two strings.",
      "Solve the coin change problem: find the minimum number of coins to make a target amount.",
    ],
    hint: "Build a 2D dp table. Identify the base cases first, then fill the table iteratively.",
  },
};

function getAssignment(lessonTitle: string) {
  return ASSIGNMENTS[lessonTitle] ?? {
    title: `${lessonTitle} – Practice Exercise`,
    tasks: [
      "Review the concepts covered in this lesson.",
      "Write a short program or code snippet that demonstrates the main concept.",
      "Identify one real-world application of what you learned and explain it in 3–4 sentences.",
    ],
    hint: "Focus on understanding the 'why' before the 'how'.",
  };
}

/* ─── Quiz component ──────────────────────────────────── */
function QuizPanel({ courseId, isLastLesson }: { courseId: number; isLastLesson: boolean }) {
  const { toast } = useToast();
  const { data: quizzes, isLoading } = useListQuizzes(courseId, { query: { enabled: true } });
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const quiz = quizzes?.[0];

  const submitMutation = useSubmitQuiz({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        if (timerRef.current) clearInterval(timerRef.current);
        toast({
          title: data.passed ? "Quiz Passed! 🎉" : "Quiz completed",
          description: `You scored ${data.score}%`,
          variant: data.passed ? "default" : "destructive",
        });
      },
    },
  });

  useEffect(() => {
    if (quiz?.timeLimit && !result) {
      setTimeLeft(quiz.timeLimit * 60);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t === null || t <= 1) {
            clearInterval(timerRef.current!);
            handleSubmit();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [quiz?.id]);

  const handleSubmit = () => {
    if (!quiz) return;
    const answerList = quiz.questions.map((q: any) => ({
      questionId: q.id,
      selectedOption: answers[q.id] ?? "",
    }));
    submitMutation.mutate({ courseId, quizId: quiz.id, data: { answers: answerList } });
  };

  const resetQuiz = () => {
    setAnswers({});
    setResult(null);
    if (quiz?.timeLimit) {
      setTimeLeft(quiz.timeLimit * 60);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t === null || t <= 1) { clearInterval(timerRef.current!); return 0; }
          return t - 1;
        });
      }, 1000);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-16 text-muted-foreground">Loading quiz…</div>;
  }

  if (!quiz) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">No quiz available for this course yet.</p>
        <p className="text-sm mt-1">Check back after completing more lessons.</p>
      </div>
    );
  }

  if (!isLastLesson && !result) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Lock className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Quiz unlocks on the final lesson</p>
        <p className="text-sm mt-1">Complete all lessons to unlock the course quiz.</p>
      </div>
    );
  }

  if (result) {
    const feedback: any[] = result.feedback ?? [];
    return (
      <div className="space-y-6">
        {/* Score card */}
        <div className={cn(
          "rounded-2xl p-6 text-center border",
          result.passed
            ? "bg-green-50 dark:bg-green-900/10 border-green-200"
            : "bg-red-50 dark:bg-red-900/10 border-red-200"
        )}>
          <div className={cn(
            "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-extrabold",
            result.passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          )}>
            {result.score}%
          </div>
          <h3 className={cn("text-xl font-bold mb-1", result.passed ? "text-green-800 dark:text-green-300" : "text-red-800 dark:text-red-300")}>
            {result.passed ? "Congratulations! You Passed!" : "Keep Practicing!"}
          </h3>
          <p className="text-sm text-muted-foreground mb-1">
            {result.correctAnswers} / {result.totalQuestions} correct answers
          </p>
          <p className="text-xs text-muted-foreground">Passing score: 60%</p>
        </div>

        {/* Per-question feedback */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">Question Review</h4>
          {quiz.questions.map((q: any, i: number) => {
            const fb = feedback.find((f: any) => f.questionId === q.id);
            const isCorrect = fb?.isCorrect;
            return (
              <div key={q.id} className={cn(
                "rounded-xl p-4 border text-sm",
                isCorrect ? "border-green-200 bg-green-50 dark:bg-green-900/10" : "border-red-200 bg-red-50 dark:bg-red-900/10"
              )}>
                <div className="flex items-start gap-2 mb-2">
                  {isCorrect
                    ? <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    : <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  }
                  <span className="font-medium">{i + 1}. {q.question}</span>
                </div>
                <div className="ml-6 space-y-0.5 text-xs text-muted-foreground">
                  <p>Your answer: <span className={cn("font-semibold", isCorrect ? "text-green-700" : "text-red-600")}>{answers[q.id] || "Not answered"}</span></p>
                  {!isCorrect && <p>Correct answer: <span className="font-semibold text-green-700">{fb?.correctAnswer}</span></p>}
                </div>
              </div>
            );
          })}
        </div>

        <Button variant="outline" onClick={resetQuiz} className="w-full gap-2">
          <RotateCcw className="w-4 h-4" /> Retake Quiz
        </Button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalQ = quiz.questions.length;

  return (
    <div className="space-y-6">
      {/* Quiz header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-bold text-lg">{quiz.title}</h3>
          {quiz.description && <p className="text-sm text-muted-foreground mt-0.5">{quiz.description}</p>}
        </div>
        {timeLeft !== null && (
          <div className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold flex-shrink-0",
            timeLeft < 120 ? "bg-red-100 text-red-700" : "bg-primary/10 text-primary"
          )}>
            <Clock className="w-4 h-4" />
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{answeredCount} of {totalQ} answered</span>
          <span>{Math.round(answeredCount / totalQ * 100)}%</span>
        </div>
        <Progress value={(answeredCount / totalQ) * 100} className="h-1.5" />
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {quiz.questions.map((q: any, i: number) => (
          <div key={q.id} className="rounded-xl border border-border bg-card p-5">
            <p className="font-medium text-sm mb-4 flex gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
              {q.question}
            </p>
            <RadioGroup
              value={answers[q.id] ?? ""}
              onValueChange={(val) => setAnswers((a) => ({ ...a, [q.id]: val }))}
            >
              <div className="space-y-2">
                {q.options.map((opt: string) => (
                  <div
                    key={opt}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                      answers[q.id] === opt
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40 hover:bg-muted/50"
                    )}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                  >
                    <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                    <Label htmlFor={`${q.id}-${opt}`} className="text-sm cursor-pointer flex-1">{opt}</Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>
        ))}
      </div>

      <Button
        className="w-full h-11 font-semibold gap-2"
        onClick={handleSubmit}
        disabled={submitMutation.isPending || answeredCount < totalQ}
      >
        {submitMutation.isPending
          ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          : <Trophy className="w-4 h-4" />
        }
        {answeredCount < totalQ ? `Answer all questions (${answeredCount}/${totalQ})` : "Submit Quiz"}
      </Button>
    </div>
  );
}

/* ─── Main LearningPage ───────────────────────────────── */
export default function LearningPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const id = Number(courseId);
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeLesson, setActiveLesson] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completedEnrollmentId, setCompletedEnrollmentId] = useState<number | null>(null);

  const { data: course, isLoading: courseLoading } = useGetCourse(id, { query: { enabled: !!id } });
  const { data: lessons } = useListLessons(id, { query: { enabled: !!id } });

  const updateProgress = useUpdateProgress({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${id}`] });
        if (data.certificateIssued) {
          setCompletedEnrollmentId(data.id);
          setShowCompleteModal(true);
        } else {
          toast({ title: "Lesson complete!", description: "Keep going — you're doing great." });
          if (activeLesson < (lessons?.length ?? 0) - 1) {
            setTimeout(() => setActiveLesson((a) => a + 1), 600);
          }
        }
      },
    },
  });

  const enrollment = course?.userEnrollment;
  const isEnrolled = !!enrollment;
  const completedLessons: number[] = enrollment?.completedLessons || [];
  const currentLesson = lessons?.[activeLesson];
  const isLastLesson = activeLesson === (lessons?.length ?? 0) - 1;
  const progress = enrollment?.progress || 0;
  const embedUrl = toEmbedUrl(currentLesson?.videoUrl);
  const assignment = getAssignment(currentLesson?.title ?? "");

  const markComplete = () => {
    if (!currentLesson) return;
    updateProgress.mutate({ courseId: id, data: { lessonId: currentLesson.id, completed: true } });
  };

  const isCompleted = currentLesson ? completedLessons.includes(currentLesson.id) : false;

  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
  }, [isAuthenticated]);

  useEffect(() => {
    if (!courseLoading && lessons && !isEnrolled) navigate(`/courses/${id}`);
  }, [courseLoading, lessons, isEnrolled]);

  if (!isAuthenticated) return null;

  if (courseLoading || !lessons) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Loading course…</p>
        </div>
      </div>
    );
  }

  if (!isEnrolled) { navigate(`/courses/${id}`); return null; }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Course complete modal ────────────────────────── */}
      {showCompleteModal && completedEnrollmentId && (
        <CourseCompleteModal
          courseTitle={course?.title ?? "this course"}
          enrollmentId={completedEnrollmentId}
          onClose={() => setShowCompleteModal(false)}
        />
      )}

      {/* ── Top bar ─────────────────────────────────────── */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
          <span className="text-muted-foreground hidden sm:inline">/</span>
          <span className="text-sm font-medium truncate hidden sm:inline max-w-xs">{course?.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <Progress value={progress} className="w-28 h-2" />
            <span className="text-xs font-medium text-muted-foreground">{Math.round(progress)}%</span>
          </div>
          {enrollment?.certificateIssued && (
            <button
              onClick={() => navigate(`/certificate/${enrollment.id}`)}
              className="flex items-center gap-1 text-xs font-medium bg-amber-100 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700 rounded-full px-2.5 py-1"
            >
              <Award className="w-3.5 h-3.5" /> Certificate
            </button>
          )}
          {/* Mobile sidebar toggle */}
          <button
            className="lg:hidden text-muted-foreground hover:text-foreground p-1"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <BookOpen className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* ── Main content ─────────────────────────────── */}
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
          {/* Video player */}
          <div className="bg-black w-full" style={{ aspectRatio: "16/9" }}>
            {embedUrl ? (
              <iframe
                key={embedUrl}
                src={`${embedUrl}?rel=0&modestbranding=1`}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                title={currentLesson?.title}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-white/40 gap-3">
                <Play className="w-16 h-16 opacity-20" />
                <p className="text-sm">No video for this lesson</p>
              </div>
            )}
          </div>

          {/* Lesson nav row */}
          <div className="px-4 sm:px-6 py-3 flex items-center justify-between border-b border-border bg-card">
            <Button
              variant="outline" size="sm"
              disabled={activeLesson === 0}
              onClick={() => setActiveLesson((a) => a - 1)}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>

            <div className="text-center flex-1 px-4">
              <p className="text-sm font-semibold truncate">{currentLesson?.title}</p>
              <p className="text-xs text-muted-foreground">{currentLesson?.duration} min • Lesson {activeLesson + 1} of {lessons.length}</p>
            </div>

            <div className="flex gap-2">
              {isCompleted ? (
                <Badge className="bg-green-100 text-green-700 border-green-200 gap-1 text-xs">
                  <CheckCircle className="w-3 h-3" /> Done
                </Badge>
              ) : (
                <Button
                  size="sm" onClick={markComplete}
                  disabled={updateProgress.isPending}
                  className="gap-1"
                >
                  {updateProgress.isPending
                    ? <div className="w-3 h-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    : <CheckCircle className="w-3.5 h-3.5" />
                  }
                  Mark Done
                </Button>
              )}
              <Button
                variant="outline" size="sm"
                disabled={isLastLesson}
                onClick={() => setActiveLesson((a) => a + 1)}
                className="gap-1"
              >
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Tabs: Lesson Info / Assignment / Quiz */}
          <div className="px-4 sm:px-6 py-6 flex-1">
            <Tabs defaultValue="info">
              <TabsList className="mb-6 w-full sm:w-auto">
                <TabsTrigger value="info" className="gap-1.5 flex-1 sm:flex-none">
                  <FileText className="w-3.5 h-3.5" /> Lesson
                </TabsTrigger>
                <TabsTrigger value="assignment" className="gap-1.5 flex-1 sm:flex-none">
                  <ClipboardList className="w-3.5 h-3.5" /> Assignment
                </TabsTrigger>
                <TabsTrigger value="quiz" className="gap-1.5 flex-1 sm:flex-none">
                  <Trophy className="w-3.5 h-3.5" />
                  Quiz
                  {isLastLesson && <span className="ml-1 w-2 h-2 rounded-full bg-amber-400 inline-block" />}
                </TabsTrigger>
              </TabsList>

              {/* Lesson Info Tab */}
              <TabsContent value="info" className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold mb-2">{currentLesson?.title}</h2>
                  {currentLesson?.description && (
                    <p className="text-muted-foreground text-sm leading-relaxed">{currentLesson.description}</p>
                  )}
                </div>

                {/* Progress overview */}
                <div className="bg-card border border-border rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">Your Progress</h3>
                    <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-3 rounded-full" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{completedLessons.length} of {lessons.length} lessons completed</span>
                    {enrollment?.certificateIssued && (
                      <span className="flex items-center gap-1 text-amber-600 font-medium">
                        <Award className="w-3.5 h-3.5" /> Certificate earned!
                      </span>
                    )}
                  </div>
                </div>

                {/* Lesson stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: Clock, label: "Duration", value: `${currentLesson?.duration} min` },
                    { icon: BookOpen, label: "Lesson", value: `${activeLesson + 1} / ${lessons.length}` },
                    { icon: CheckCircle, label: "Status", value: isCompleted ? "Completed" : "In Progress" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="bg-muted/50 rounded-xl p-3 text-center border border-border">
                      <Icon className="w-4 h-4 mx-auto mb-1 text-primary" />
                      <p className="text-xs font-semibold">{value}</p>
                      <p className="text-xs text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </div>

                {currentLesson?.resourceUrl && (
                  <a
                    href={currentLesson.resourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-primary hover:underline font-medium"
                  >
                    📎 Download Lesson Resources
                  </a>
                )}
              </TabsContent>

              {/* Assignment Tab */}
              <TabsContent value="assignment" className="space-y-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0">
                    <ClipboardList className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{assignment.title}</h3>
                    <p className="text-sm text-muted-foreground">Complete after watching the video</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {assignment.tasks.map((task, i) => (
                    <div key={i} className="flex gap-3 p-4 rounded-xl border border-border bg-card hover:bg-muted/30 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-line">{task}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                    💡 Hint
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{assignment.hint}</p>
                </div>

                <div className="flex gap-2 pt-2">
                  {isCompleted ? (
                    <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                      <CheckCircle className="w-4 h-4" /> Assignment submitted — lesson marked done
                    </div>
                  ) : (
                    <Button onClick={markComplete} disabled={updateProgress.isPending} className="gap-2">
                      {updateProgress.isPending
                        ? <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        : <CheckCircle className="w-4 h-4" />
                      }
                      Mark Lesson Complete
                    </Button>
                  )}
                </div>
              </TabsContent>

              {/* Quiz Tab */}
              <TabsContent value="quiz">
                <QuizPanel courseId={id} isLastLesson={isLastLesson} />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* ── Sidebar: lesson list ─────────────────────── */}
        <>
          {/* Mobile overlay */}
          {sidebarOpen && (
            <div
              className="lg:hidden fixed inset-0 bg-black/40 z-20"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          <aside className={cn(
            "flex-shrink-0 flex flex-col border-l border-border bg-card overflow-hidden transition-all duration-200",
            "lg:w-80 lg:static lg:z-auto",
            sidebarOpen
              ? "fixed right-0 top-0 bottom-0 w-80 z-30 shadow-2xl"
              : "w-0 lg:w-80"
          )}>
            <div className="p-4 border-b border-border flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Course Content</h3>
                <span className="text-xs text-muted-foreground">{completedLessons.length}/{lessons.length} done</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>

            <div className="flex-1 overflow-y-auto">
              {lessons.map((lesson: any, i: number) => {
                const isDone = completedLessons.includes(lesson.id);
                const isActive = i === activeLesson;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => { setActiveLesson(i); setSidebarOpen(false); }}
                    className={cn(
                      "w-full flex items-start gap-3 px-4 py-3.5 border-b border-border text-left transition-colors",
                      isActive ? "bg-primary/8 border-l-[3px] border-l-primary" : "hover:bg-muted/50"
                    )}
                  >
                    <div className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold",
                      isDone ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                        : isActive ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    )}>
                      {isDone ? <CheckCircle className="w-4 h-4" /> : i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        "text-xs font-medium leading-snug",
                        isActive && "text-primary",
                        isDone && "text-muted-foreground"
                      )}>{lesson.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{lesson.duration} min</span>
                        {isDone && <span className="text-xs text-green-600 font-medium">✓</span>}
                        {i === (lessons.length - 1) && (
                          <span className="text-xs text-amber-600 font-medium">Quiz</span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </>
      </div>
    </div>
  );
}
