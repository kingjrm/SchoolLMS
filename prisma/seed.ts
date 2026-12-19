import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding School LMS database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // Users (idempotent upserts)
  const admin = await prisma.user.upsert({
    where: { email: "admin@schoollms.com" },
    update: {},
    create: {
      username: "admin",
      email: "admin@schoollms.com",
      password: passwordHash,
      firstName: "System",
      lastName: "Administrator",
      role: "admin",
      status: "active",
      isVerified: true,
      department: "Administration",
      bio: "Platform administrator overseeing School LMS operations, users, and academic terms.",
    },
  });

  const teacher1 = await prisma.user.upsert({
    where: { email: "jsmith@schoollms.com" },
    update: {},
    create: {
      username: "jsmith",
      email: "jsmith@schoollms.com",
      password: passwordHash,
      firstName: "John",
      lastName: "Smith",
      role: "teacher",
      status: "active",
      isVerified: true,
      department: "Computer Science",
      phone: "+63 917 555 0124",
      bio: "Senior Computer Science instructor specializing in programming fundamentals, full-stack web engineering, and systems design.",
    },
  });

  const teacher2 = await prisma.user.upsert({
    where: { email: "mdavis@schoollms.com" },
    update: {},
    create: {
      username: "mdavis",
      email: "mdavis@schoollms.com",
      password: passwordHash,
      firstName: "Mary",
      lastName: "Davis",
      role: "teacher",
      status: "active",
      isVerified: true,
      department: "Mathematics & Sciences",
      phone: "+63 917 555 0198",
      bio: "Mathematics educator with over 12 years of experience teaching algebra, calculus, and applied physics.",
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "astudent@schoollms.com" },
    update: {},
    create: {
      username: "astudent",
      email: "astudent@schoollms.com",
      password: passwordHash,
      firstName: "Alice",
      lastName: "Johnson",
      role: "student",
      status: "active",
      isVerified: true,
      department: "BS Computer Science",
      phone: "+63 918 555 0101",
      bio: "Passionate CS student exploring web technologies and machine learning.",
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "bstudent@schoollms.com" },
    update: {},
    create: {
      username: "bstudent",
      email: "bstudent@schoollms.com",
      password: passwordHash,
      firstName: "Bob",
      lastName: "Wilson",
      role: "student",
      status: "active",
      isVerified: true,
      department: "BS Information Technology",
      bio: "IT undergraduate focused on cloud architecture and modern React applications.",
    },
  });

  const student3 = await prisma.user.upsert({
    where: { email: "cstudent@schoollms.com" },
    update: {},
    create: {
      username: "cstudent",
      email: "cstudent@schoollms.com",
      password: passwordHash,
      firstName: "Charlie",
      lastName: "Brown",
      role: "student",
      status: "active",
      isVerified: true,
      department: "BS Computer Engineering",
      bio: "Engineering student with a strong interest in mathematics and embedded systems.",
    },
  });

  // Academic Terms
  const existingTerms = await prisma.academicTerm.count();
  let activeTerm = await prisma.academicTerm.findFirst({ where: { name: "Spring 2026" } });
  if (existingTerms === 0 || !activeTerm) {
    await prisma.academicTerm.createMany({
      data: [
        {
          name: "Fall 2025",
          startDate: new Date("2025-09-01"),
          endDate: new Date("2025-12-15"),
          isActive: false,
        },
        {
          name: "Spring 2026",
          startDate: new Date("2026-01-01"),
          endDate: new Date("2026-04-30"),
          isActive: true,
        },
        {
          name: "Summer 2026",
          startDate: new Date("2026-06-01"),
          endDate: new Date("2026-08-15"),
          isActive: false,
        },
      ],
    });
    activeTerm = await prisma.academicTerm.findFirstOrThrow({ where: { name: "Spring 2026" } });
  }

  // Courses
  const cs101 = await prisma.course.upsert({
    where: { code: "CS101" },
    update: {},
    create: {
      code: "CS101",
      title: "Introduction to Programming",
      description:
        "Learn the core foundations of problem solving, algorithms, variables, loops, functions, and Python programming from scratch.",
      category: "Computer Science",
      teacherId: teacher1.id,
      termId: activeTerm.id,
      credits: 3,
      maxStudents: 35,
      joinCode: "CS101A",
      status: "active",
    },
  });

  const cs201 = await prisma.course.upsert({
    where: { code: "CS201" },
    update: {},
    create: {
      code: "CS201",
      title: "Full-Stack Web Development",
      description:
        "Build responsive, accessible web applications using modern HTML, CSS, React, Next.js, and PostgreSQL backends.",
      category: "Web Engineering",
      teacherId: teacher1.id,
      termId: activeTerm.id,
      credits: 3,
      maxStudents: 30,
      joinCode: "WEB201",
      status: "active",
    },
  });

  const math101 = await prisma.course.upsert({
    where: { code: "MATH101" },
    update: {},
    create: {
      code: "MATH101",
      title: "College Algebra & Calculus Prep",
      description:
        "Master algebraic structures, linear equations, functions, polynomials, and analytical geometry required for STEM majors.",
      category: "Mathematics",
      teacherId: teacher2.id,
      termId: activeTerm.id,
      credits: 4,
      maxStudents: 40,
      joinCode: "MTH101",
      status: "active",
    },
  });

  const phys101 = await prisma.course.upsert({
    where: { code: "PHYS101" },
    update: {},
    create: {
      code: "PHYS101",
      title: "Physics I: Mechanics & Waves",
      description:
        "Explore classical mechanics, kinematics, Newton's laws, energy conservation, momentum, and wave phenomena.",
      category: "Natural Sciences",
      teacherId: teacher2.id,
      termId: activeTerm.id,
      credits: 4,
      maxStudents: 32,
      joinCode: "PHY101",
      status: "active",
    },
  });

  // Enrollments
  const enrollmentPairs = [
    [cs101.id, student1.id],
    [cs101.id, student2.id],
    [cs101.id, student3.id],
    [cs201.id, student1.id],
    [cs201.id, student2.id],
    [math101.id, student1.id],
    [math101.id, student2.id],
    [math101.id, student3.id],
    [phys101.id, student1.id],
    [phys101.id, student3.id],
  ];

  for (const [courseId, studentId] of enrollmentPairs) {
    await prisma.enrollment.upsert({
      where: { courseId_studentId: { courseId, studentId } },
      update: {},
      create: { courseId, studentId, status: "enrolled" },
    });
  }

  // Materials, Assignments, Grades, Announcements, Quizzes, Tasks, News, System Announcements
  const existingAssignments = await prisma.assignment.count();
  if (existingAssignments === 0) {
    await prisma.courseMaterial.createMany({
      data: [
        {
          courseId: cs101.id,
          title: "Python Basics — Chapter 1 Slides",
          description: "Overview of Python syntax, REPL, and basic I/O.",
          fileType: "pdf",
          uploadedBy: teacher1.id,
        },
        {
          courseId: cs101.id,
          title: "Variables, Types & Control Flow",
          description: "Annotated guide with 15 practice exercises.",
          fileType: "pdf",
          uploadedBy: teacher1.id,
        },
        {
          courseId: cs201.id,
          title: "Modern React & Next.js App Router Handbook",
          description: "Reference notes on server components, routing, and data fetching.",
          fileType: "pdf",
          uploadedBy: teacher1.id,
        },
        {
          courseId: math101.id,
          title: "Algebra Formula Reference Sheet",
          description: "Quadratic formula, exponents, logarithms, and graphing rules.",
          fileType: "pdf",
          uploadedBy: teacher2.id,
        },
      ],
    });

    const daysFromNow = (d: number) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

    const a1 = await prisma.assignment.create({
      data: {
        courseId: cs101.id,
        title: "Assignment 1: Hello World & CLI Calculator",
        description: "Write a clean Python CLI calculator supporting +, -, *, / with input validation.",
        dueDate: daysFromNow(7),
        maxScore: 100,
        createdBy: teacher1.id,
      },
    });
    const a2 = await prisma.assignment.create({
      data: {
        courseId: cs101.id,
        title: "Assignment 2: Data Structures Lab",
        description: "Implement a stack and queue using Python lists and analyze time complexity.",
        dueDate: daysFromNow(14),
        maxScore: 100,
        createdBy: teacher1.id,
      },
    });
    const a3 = await prisma.assignment.create({
      data: {
        courseId: cs201.id,
        title: "Portfolio Landing Page in Next.js",
        description: "Build a responsive personal portfolio page using Tailwind CSS and React components.",
        dueDate: daysFromNow(10),
        maxScore: 100,
        createdBy: teacher1.id,
      },
    });
    const a4 = await prisma.assignment.create({
      data: {
        courseId: math101.id,
        title: "Linear & Quadratic Equations Problem Set",
        description: "Complete problems 1 through 20 showing complete algebraic derivations.",
        dueDate: daysFromNow(-3),
        maxScore: 100,
        createdBy: teacher2.id,
      },
    });

    // Submissions & grades
    await prisma.assignmentSubmission.createMany({
      data: [
        {
          assignmentId: a1.id,
          studentId: student1.id,
          submissionText: "Implemented CLI calculator with error handling for division by zero.",
          status: "graded",
          isCompleted: true,
        },
        {
          assignmentId: a1.id,
          studentId: student2.id,
          submissionText: "Submitted Python calculator script with menu loop.",
          status: "submitted",
          isCompleted: true,
        },
        {
          assignmentId: a4.id,
          studentId: student1.id,
          submissionText: "Completed all 20 derivations in attached PDF.",
          status: "graded",
          isCompleted: true,
        },
        {
          assignmentId: a3.id,
          studentId: student1.id,
          submissionText: "Deployed Next.js portfolio prototype to preview URL.",
          status: "submitted",
          isCompleted: true,
        },
      ],
    });

    await prisma.grade.createMany({
      data: [
        {
          assignmentId: a1.id,
          studentId: student1.id,
          score: 94,
          feedback: "Excellent code structure and thorough edge-case validation!",
          gradedBy: teacher1.id,
          gradedAt: new Date(),
        },
        {
          assignmentId: a4.id,
          studentId: student1.id,
          score: 88,
          feedback: "Strong derivations. Double-check the sign in problem #17.",
          gradedBy: teacher2.id,
          gradedAt: new Date(),
        },
      ],
    });

    // Course announcements
    await prisma.announcement.createMany({
      data: [
        {
          courseId: cs101.id,
          postedBy: teacher1.id,
          title: "Welcome to CS101 — Spring 2026!",
          content:
            "Welcome to Introduction to Programming! Please review the Week 1 syllabus and join our study channel before our first lab session.",
          pinned: true,
          imagePath: "/uploads/announcements/announcement_1767885268_695fc9d4eb8ae.png",
        },
        {
          courseId: cs201.id,
          postedBy: teacher1.id,
          title: "Next.js & React Workshop This Friday",
          content:
            "We will walk through building full-stack API routes, forms, and deploying to Render live during our lab period.",
          pinned: true,
          externalLink: "https://nextjs.org/docs",
        },
        {
          courseId: math101.id,
          postedBy: teacher2.id,
          title: "Midterm Review Session",
          content:
            "An optional review session covering Chapters 1–4 will be held next Wednesday at 3:00 PM.",
          pinned: false,
        },
      ],
    });

    // Sample Quiz
    const quiz = await prisma.quiz.create({
      data: {
        courseId: cs101.id,
        title: "Week 1: Python Fundamentals Check",
        description: "Quick 3-question formative quiz covering variables, types, and loops.",
        dueDate: daysFromNow(5),
        maxScore: 30,
        passScore: 18,
        timeLimit: 15,
        createdBy: teacher1.id,
      },
    });

    const q1 = await prisma.quizQuestion.create({
      data: {
        quizId: quiz.id,
        questionText: "Which keyword defines a function in Python?",
        questionType: "multiple_choice",
        points: 10,
        questionOrder: 1,
        answers: {
          create: [
            { answerText: "def", isCorrect: true, answerOrder: 1 },
            { answerText: "function", isCorrect: false, answerOrder: 2 },
            { answerText: "func", isCorrect: false, answerOrder: 3 },
            { answerText: "lambda", isCorrect: false, answerOrder: 4 },
          ],
        },
      },
    });

    await prisma.quizQuestion.create({
      data: {
        quizId: quiz.id,
        questionText: "In Python, lists are mutable sequences.",
        questionType: "true_false",
        points: 10,
        questionOrder: 2,
        answers: {
          create: [
            { answerText: "True", isCorrect: true, answerOrder: 1 },
            { answerText: "False", isCorrect: false, answerOrder: 2 },
          ],
        },
      },
    });

    await prisma.quizQuestion.create({
      data: {
        quizId: quiz.id,
        questionText: "What built-in function returns the number of items in a list?",
        questionType: "short_answer",
        points: 10,
        questionOrder: 3,
      },
    });
    void q1;

    // Student tasks
    await prisma.studentTask.createMany({
      data: [
        {
          studentId: student1.id,
          title: "Review Chapter 3 slides for CS101",
          dueDate: daysFromNow(2),
          priority: "high",
          isCompleted: false,
        },
        {
          studentId: student1.id,
          title: "Complete Next.js portfolio wireframe",
          dueDate: daysFromNow(4),
          priority: "medium",
          isCompleted: false,
        },
        {
          studentId: student1.id,
          title: "Organize Physics I lab notes",
          dueDate: daysFromNow(6),
          priority: "low",
          isCompleted: true,
        },
      ],
    });

    // Time log for student1 today
    await prisma.studentTimeLog.create({
      data: {
        studentId: student1.id,
        courseId: cs101.id,
        sessionStart: new Date(Date.now() - 45 * 60 * 1000),
        sessionEnd: new Date(),
        durationSeconds: 2700,
        pageType: "course",
      },
    });
  }

  // News
  const existingNews = await prisma.news.count();
  if (existingNews === 0) {
    await prisma.news.createMany({
      data: [
        {
          title: "Spring 2026 Enrollment Is Now Open",
          summary: "Students can now enroll in Spring 2026 courses using instructor join codes.",
          content:
            "We are excited to announce that registration for the Spring 2026 semester is now open! Students can join classes directly from the Student Portal using course invite codes provided by their instructors. Review the updated catalog and make sure your course load aligns with your academic plan before the add/drop deadline.",
          imageUrl: "/uploads/news/news_69611dd91eaeb.png",
          author: "Admin Team",
          postedBy: admin.id,
          status: "published",
          views: 128,
        },
        {
          title: "School LMS Upgraded to Next.js & React",
          summary: "Faster navigation, interactive analytics, and a completely redesigned learning interface.",
          content:
            "Our platform has been modernized with Next.js App Router, React 19, and PostgreSQL for blazing-fast performance and cloud reliability. Enjoy dark navy & amber visual polish, mobile-responsive sidebars, real-time charts, and streamlined assignment and quiz workflows across Admin, Teacher, and Student portals.",
          author: "Engineering Team",
          postedBy: admin.id,
          status: "published",
          views: 245,
        },
        {
          title: "Academic Calendar & Finals Preparation",
          summary: "Key dates for midterms, project demos, and extended library hours.",
          content:
            "The academic calendar for Spring 2026 has been published. Midterm exams will run from March 16 to March 20, followed by project defense week in mid-April. Extended library hours and faculty consultation slots are available throughout the final examination period.",
          author: "Academic Affairs",
          postedBy: admin.id,
          status: "published",
          views: 94,
        },
      ],
    });
  }

  // System announcements
  const existingSysAnn = await prisma.systemAnnouncement.count();
  if (existingSysAnn === 0) {
    await prisma.systemAnnouncement.createMany({
      data: [
        {
          title: "Scheduled Cloud Deployment Window",
          content:
            "The LMS will briefly refresh during our Render deployment window tonight from 2:00 AM to 2:15 AM. Please save draft work ahead of time.",
          priority: "high",
          postedBy: admin.id,
          status: "active",
          targetAudience: "all",
        },
        {
          title: "New Join Code Enrollment Workflow",
          content:
            "Students can now click the orange + button inside the Student Portal to enroll instantly with a 6-character course invite code.",
          priority: "medium",
          postedBy: admin.id,
          status: "active",
          targetAudience: "students",
        },
        {
          title: "Faculty Teaching Workshop — Spring 2026",
          content:
            "Join our interactive session on crafting formative quizzes and rubric-based feedback inside the updated Teacher Portal.",
          priority: "normal",
          postedBy: admin.id,
          status: "active",
          targetAudience: "teachers",
        },
      ],
    });
  }

  // Activity log
  const existingLogs = await prisma.activityLog.count();
  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          userId: admin.id,
          userName: "System Administrator",
          userEmail: admin.email,
          role: "admin",
          action: "Initialized Spring 2026 academic term",
          details: "Term activated with 4 courses",
        },
        {
          userId: teacher1.id,
          userName: "John Smith",
          userEmail: teacher1.email,
          role: "teacher",
          action: "Published CS101 Week 1 quiz and assignment",
          details: "3 questions, 100-point CLI lab",
        },
        {
          userId: student1.id,
          userName: "Alice Johnson",
          userEmail: student1.email,
          role: "student",
          action: "Submitted Assignment 1 in CS101",
          details: "Graded 94/100",
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
  console.log("Demo credentials (all passwords: password123):");
  console.log("  Admin:   admin@schoollms.com");
  console.log("  Teacher: jsmith@schoollms.com");
  console.log("  Student: astudent@schoollms.com");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
