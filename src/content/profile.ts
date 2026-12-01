/**
 * Single source of truth for all portfolio content.
 * Edit this file to update the site, resume and AI assistant.
 * Fields set to `null` / marked placeholder are NOT shown as fact.
 */

export const profile = {
  name: "SK Rakip",
  title: "Full-Stack Developer | AI Agent Developer | Software Engineer",
  shortTitle: "Full-Stack & AI Agent Developer",
  location: "Nagaur, Rajasthan, India",
  experienceYears: "3+",
  summary:
    "Full-stack developer with 3+ years of experience building web applications with React, Next.js, PHP and Laravel, and integrating AI agents and automation. I care about maintainable architecture, testing, secure code and reliable deployment.",
  // Verified by owner. `null` hides the item everywhere.
  contact: {
    email: "rakib701074@gmail.com" as string | null,
    phone: "7010740413" as string | null,
    github: "https://github.com/rakib701074" as string | null, // profile checked: exists (HTTP 200)
    linkedin: null as string | null,
    photo: "/photo.jpg" as string | null, // file in /public; owner-provided
  },
  company: {
    name: "RSA Tech Zone",
    role: "Founder / Owner",
    // TODO(owner): set the official website URL once confirmed; null hides the link.
    website: null as string | null,
    description:
      "RSA Tech Zone is my own technology brand, through which I offer software development services. No registration details, client names or business metrics are published here.",
  },
  education: {
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "BR Mirdha College, Nagaur, Rajasthan",
    period: "2022–2025",
  },
};

export type SkillCategory = { name: string; skills: string[] };

export const skillCategories: SkillCategory[] = [
  { name: "Frontend", skills: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Responsive design"] },
  { name: "Backend", skills: ["PHP", "Laravel", "REST APIs", "Authentication", "Authorization", "Integrations"] },
  { name: "Databases", skills: ["MySQL", "MongoDB", "Database design", "Query optimization"] },
  { name: "AI & Automation", skills: ["AI agents", "Prompt engineering", "LLM APIs", "Tool calling", "Workflow automation", "RAG", "Agent integrations"] },
  { name: "Testing & Security", skills: ["Unit testing", "Integration testing", "End-to-end testing", "API testing", "Input validation", "RBAC", "Secure coding"] },
  { name: "DevOps & Infrastructure", skills: ["Docker", "Docker Compose", "Kubernetes", "CI/CD", "GitHub Actions", "Linux", "Deployment", "Monitoring", "Logging"] },
  { name: "SEO & Growth", skills: ["Technical SEO", "AEO", "Semantic HTML", "Structured data", "Performance", "Accessibility"] },
];

export type ExperienceItem = {
  role: string;
  employer: string;
  dates: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  placeholder: boolean;
};

// TODO(owner): replace with real employment history. Nothing here is factual.
export const experience: ExperienceItem[] = [
  {
    role: "[Job title — to be added]",
    employer: "[Employer — to be added]",
    dates: "[Start] – [End]",
    responsibilities: ["[Add responsibilities]"],
    technologies: [],
    achievements: [],
    placeholder: true,
  },
];

/** Experience safe to show on the public resume/PDF: placeholders (bracketed text) are never published there. */
export const publicExperience = experience.filter((e) => !e.placeholder);

export type Project = {
  slug: string;
  name: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  architecture: string;
  challenges: string;
  github: string | null;
  demo: string | null;
  results: string | null;
  sample: boolean;
};

// TODO(owner): replace sample projects with real work.
export const projects: Project[] = [
  {
    slug: "sample-laravel-api",
    name: "Sample: Laravel REST API",
    summary: "Demonstration project showing the intended structure of a Laravel API with auth and RBAC.",
    problem: "Placeholder: describe the real problem the project solved.",
    solution: "Placeholder: describe your actual solution.",
    features: ["Token authentication", "Role-based access control", "Validated request classes", "Automated API tests"],
    stack: ["Laravel", "PHP", "MySQL", "PHPUnit"],
    architecture: "Placeholder: controller → service → repository layering with form-request validation.",
    challenges: "Placeholder: describe real technical challenges.",
    github: null,
    demo: null,
    results: null,
    sample: true,
  },
  {
    slug: "sample-nextjs-dashboard",
    name: "Sample: Next.js Dashboard",
    summary: "Demonstration project showing a typed React/Next.js dashboard with tests and CI.",
    problem: "Placeholder: describe the real problem the project solved.",
    solution: "Placeholder: describe your actual solution.",
    features: ["Server components", "Typed API client", "Accessible UI", "Playwright end-to-end tests"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    architecture: "Placeholder: App Router with server-side data fetching and a typed service layer.",
    challenges: "Placeholder: describe real technical challenges.",
    github: null,
    demo: null,
    results: null,
    sample: true,
  },
];

export type AgentShowcase = {
  name: string;
  useCase: string;
  workflow: string;
  tech: string[];
  safety: string;
  status: "conceptual" | "demo";
};

export const agents: AgentShowcase[] = [
  { name: "AI Coding Assistant", useCase: "Explain, review and refactor code.", workflow: "Read context → propose change → run tests → report.", tech: ["LLM API", "Tool calling"], safety: "Sandboxed execution; human review before merge.", status: "conceptual" },
  { name: "Research & Summarization Agent", useCase: "Collect sources and produce cited summaries.", workflow: "Search → fetch → extract → summarize with citations.", tech: ["LLM API", "Web search tool"], safety: "Source citations; untrusted-content isolation.", status: "conceptual" },
  { name: "Customer-Support Agent", useCase: "Answer FAQs and escalate to humans.", workflow: "Classify → retrieve answer → respond or escalate.", tech: ["LLM API", "RAG"], safety: "Scoped knowledge base; escalation path.", status: "conceptual" },
  { name: "Document Q&A / RAG Assistant", useCase: "Answer questions grounded in documents.", workflow: "Chunk → embed → retrieve → answer with sources.", tech: ["Embeddings", "Vector store", "LLM API"], safety: "Answers only from retrieved context.", status: "conceptual" },
  { name: "Workflow Automation Agent", useCase: "Automate repetitive multi-system tasks.", workflow: "Trigger → plan → call tools → log outcome.", tech: ["Webhooks", "Queues", "LLM API"], safety: "Allow-listed actions; audit log.", status: "conceptual" },
  { name: "Multi-step Tool-using Agent", useCase: "Complete goals needing several tools.", workflow: "Plan → act → observe → iterate with step limits.", tech: ["Tool calling", "LLM API"], safety: "Step and budget limits; confirmation for risky actions.", status: "conceptual" },
];

export const services: { name: string; description: string }[] = [
  { name: "Full-Stack Web Development", description: "End-to-end web applications, from database to UI." },
  { name: "React and Next.js Development", description: "Fast, accessible, typed front-ends." },
  { name: "Laravel API Development", description: "Secure, well-structured REST APIs." },
  { name: "AI Agent Development and Integration", description: "Adding LLM-powered features with safe fallbacks." },
  { name: "Automation and Prompt Engineering", description: "Workflow automation and reliable prompts." },
  { name: "Software Testing and Quality Assurance", description: "Unit, integration and end-to-end testing." },
  { name: "Technical SEO and AEO", description: "Metadata, structured data and answer-focused content." },
  { name: "Docker, CI/CD and Deployment", description: "Containerized builds and automated pipelines." },
];

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#ai", label: "AI Agents" },
  { href: "/#services", label: "Services" },
  { href: "/resume", label: "Resume" },
  { href: "/#contact", label: "Contact" },
];
