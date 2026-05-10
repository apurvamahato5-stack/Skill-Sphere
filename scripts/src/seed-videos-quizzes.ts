import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { lessonsTable, quizzesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const videoUpdates: { id: number; videoUrl: string }[] = [
  // Course 1 – C Programming
  { id: 1,  videoUrl: "https://www.youtube.com/embed/KJgsSFOSQv0" },
  { id: 2,  videoUrl: "https://www.youtube.com/embed/Bud8H-rI4dE" },
  { id: 3,  videoUrl: "https://www.youtube.com/embed/q-hVNNjNMRM" },
  { id: 4,  videoUrl: "https://www.youtube.com/embed/LCPTaKXBMZU" },
  { id: 5,  videoUrl: "https://www.youtube.com/embed/NaIFgTFBT-Y" },
  { id: 6,  videoUrl: "https://www.youtube.com/embed/zuegQmMdy8M" },
  { id: 7,  videoUrl: "https://www.youtube.com/embed/6s5pANPjXxU" },
  // Course 4 – Python
  { id: 8,  videoUrl: "https://www.youtube.com/embed/_uQrJ0TkZlc" },
  { id: 9,  videoUrl: "https://www.youtube.com/embed/khKv-8q7YmY" },
  { id: 10, videoUrl: "https://www.youtube.com/embed/PqFKRqpHrjw" },
  { id: 11, videoUrl: "https://www.youtube.com/embed/9Os0o3wzS_I" },
  { id: 12, videoUrl: "https://www.youtube.com/embed/ZDa-Z5JzLYM" },
  { id: 13, videoUrl: "https://www.youtube.com/embed/Uh2ebFW8OYM" },
  { id: 14, videoUrl: "https://www.youtube.com/embed/QUT1VHiLmmI" },
  // Course 11 – DSA
  { id: 15, videoUrl: "https://www.youtube.com/embed/RBSGKlAvoiM" },
  { id: 16, videoUrl: "https://www.youtube.com/embed/njTh_OwMljA" },
  { id: 17, videoUrl: "https://www.youtube.com/embed/wjI1WNcIntg" },
  { id: 18, videoUrl: "https://www.youtube.com/embed/oSWTXtMglKE" },
  { id: 19, videoUrl: "https://www.youtube.com/embed/t0Cq6tVNRBA" },
  { id: 20, videoUrl: "https://www.youtube.com/embed/tWVWeAqZ0WU" },
  { id: 21, videoUrl: "https://www.youtube.com/embed/vYquumk4nWw" },
];

const quizData = [
  {
    courseId: 1,
    title: "C Programming – Final Quiz",
    description: "Test your understanding of C programming fundamentals.",
    timeLimit: 15,
    questions: [
      { id: 1, question: "Which of the following is the correct way to declare an integer variable in C?", options: ["int x;", "integer x;", "var x: int;", "x = int;"], correctAnswer: "int x;" },
      { id: 2, question: "What is the output of: printf(\"%d\", 5 + 3 * 2);", options: ["16", "11", "10", "13"], correctAnswer: "11" },
      { id: 3, question: "Which operator is used to access a structure member through a pointer?", options: [".", "->", "::", "*"], correctAnswer: "->" },
      { id: 4, question: "What does malloc() return if memory allocation fails?", options: ["0", "NULL", "-1", "It throws an exception"], correctAnswer: "NULL" },
      { id: 5, question: "Which loop always executes at least once?", options: ["for", "while", "do-while", "None of these"], correctAnswer: "do-while" },
      { id: 6, question: "What is the size of a char data type in C?", options: ["2 bytes", "4 bytes", "1 byte", "8 bytes"], correctAnswer: "1 byte" },
      { id: 7, question: "What does the 'break' statement do inside a loop?", options: ["Skips the current iteration", "Exits the loop immediately", "Restarts the loop", "Pauses execution"], correctAnswer: "Exits the loop immediately" },
      { id: 8, question: "Which function is used to read a string from stdin?", options: ["getchar()", "scanf()", "fgets()", "Both B and C"], correctAnswer: "Both B and C" },
      { id: 9, question: "What is a pointer in C?", options: ["A data type", "A variable that stores a memory address", "A function parameter", "A special keyword"], correctAnswer: "A variable that stores a memory address" },
      { id: 10, question: "What does the '&' operator do when used with a variable?", options: ["Bitwise AND", "Returns the memory address of the variable", "Dereferences a pointer", "None of these"], correctAnswer: "Returns the memory address of the variable" },
    ],
  },
  {
    courseId: 4,
    title: "Python Programming – Final Quiz",
    description: "Assess your Python programming skills.",
    timeLimit: 15,
    questions: [
      { id: 1, question: "Which of these is a valid Python variable name?", options: ["2value", "_myVar", "my-var", "class"], correctAnswer: "_myVar" },
      { id: 2, question: "What is the output of: print(type(3.14))?", options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'double'>"], correctAnswer: "<class 'float'>" },
      { id: 3, question: "How do you create an empty list in Python?", options: ["list = {}", "list = []", "list = ()", "list = <empty>"], correctAnswer: "list = []" },
      { id: 4, question: "What keyword is used to define a function in Python?", options: ["function", "def", "fun", "define"], correctAnswer: "def" },
      { id: 5, question: "What does the 'self' parameter represent in a class method?", options: ["The class itself", "The instance of the class", "A static reference", "The parent class"], correctAnswer: "The instance of the class" },
      { id: 6, question: "Which method removes and returns the last item from a list?", options: ["remove()", "delete()", "pop()", "discard()"], correctAnswer: "pop()" },
      { id: 7, question: "What is the output of: print(10 // 3)?", options: ["3.33", "3", "4", "1"], correctAnswer: "3" },
      { id: 8, question: "How do you open a file for reading in Python?", options: ["open('file', 'w')", "open('file', 'r')", "open('file', 'a')", "open('file', 'x')"], correctAnswer: "open('file', 'r')" },
      { id: 9, question: "What does the 'pass' statement do?", options: ["Exits the function", "Does nothing – acts as a placeholder", "Skips an iteration", "Raises an error"], correctAnswer: "Does nothing – acts as a placeholder" },
      { id: 10, question: "Which Python library provides support for arrays and matrices?", options: ["Pandas", "Matplotlib", "NumPy", "SciPy"], correctAnswer: "NumPy" },
    ],
  },
  {
    courseId: 11,
    title: "Data Structures & Algorithms – Final Quiz",
    description: "Validate your DSA knowledge.",
    timeLimit: 20,
    questions: [
      { id: 1, question: "What is the time complexity of searching in a balanced BST?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correctAnswer: "O(log n)" },
      { id: 2, question: "Which data structure follows the LIFO principle?", options: ["Queue", "Stack", "Linked List", "Tree"], correctAnswer: "Stack" },
      { id: 3, question: "What is the worst-case time complexity of Quick Sort?", options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], correctAnswer: "O(n²)" },
      { id: 4, question: "In a max-heap, the root node contains:", options: ["The minimum element", "The maximum element", "A random element", "The median element"], correctAnswer: "The maximum element" },
      { id: 5, question: "Which traversal visits nodes in Left-Root-Right order?", options: ["Pre-order", "Post-order", "In-order", "Level-order"], correctAnswer: "In-order" },
      { id: 6, question: "What data structure is used in BFS (Breadth-First Search)?", options: ["Stack", "Queue", "Heap", "Tree"], correctAnswer: "Queue" },
      { id: 7, question: "The time complexity of dynamic programming (memoization) for Fibonacci is:", options: ["O(2ⁿ)", "O(n²)", "O(n)", "O(log n)"], correctAnswer: "O(n)" },
      { id: 8, question: "Which of the following is NOT an advantage of a linked list over an array?", options: ["Dynamic size", "Efficient insertion/deletion", "Random access in O(1)", "No memory pre-allocation"], correctAnswer: "Random access in O(1)" },
      { id: 9, question: "What is the space complexity of merge sort?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], correctAnswer: "O(n)" },
      { id: 10, question: "Dijkstra's algorithm is used for:", options: ["Sorting elements", "Finding the shortest path in a weighted graph", "Balancing a BST", "Detecting cycles in a graph"], correctAnswer: "Finding the shortest path in a weighted graph" },
    ],
  },
];

async function main() {
  console.log("Updating lesson video URLs...");
  for (const { id, videoUrl } of videoUpdates) {
    await db.update(lessonsTable).set({ videoUrl }).where(eq(lessonsTable.id, id));
    console.log(`  ✓ Lesson ${id} → ${videoUrl.split("/").pop()}`);
  }

  console.log("\nSeeding quizzes...");
  for (const quiz of quizData) {
    const existing = await db.select().from(quizzesTable).where(eq(quizzesTable.courseId, quiz.courseId));
    if (existing.length > 0) {
      console.log(`  ⚠ Quiz for course ${quiz.courseId} already exists, skipping.`);
      continue;
    }
    await db.insert(quizzesTable).values({
      courseId: quiz.courseId,
      title: quiz.title,
      description: quiz.description,
      timeLimit: quiz.timeLimit,
      questions: quiz.questions,
    });
    console.log(`  ✓ Quiz for course ${quiz.courseId}: "${quiz.title}"`);
  }

  console.log("\nDone!");
  await pool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
