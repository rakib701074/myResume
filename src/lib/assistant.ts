import { profile, skillCategories, services, projects } from "@/content/profile";

export type AssistantReply = {
  answer: string;
  links: { label: string; href: string }[];
  source: "fallback" | "llm";
};

/** Verified facts only; this is the sole context given to the LLM and the fallback. */
export function buildContext(): string {
  return [
    `Name: ${profile.name}`,
    `Title: ${profile.title}`,
    `Location: ${profile.location}`,
    `Experience: ${profile.experienceYears} years`,
    `Company: ${profile.name} is ${profile.company.role} of ${profile.company.name} (no registration, client or revenue details are published)`,
    `Public contact: ${[profile.contact.email, profile.contact.phone, profile.contact.github].filter(Boolean).join(", ")}`,
    `Education: ${profile.education.degree}, ${profile.education.institution}, ${profile.education.period}`,
    `Skills: ${skillCategories.map((c) => `${c.name}: ${c.skills.join(", ")}`).join(" | ")}`,
    `Services: ${services.map((s) => s.name).join(", ")}`,
    `Projects: ${projects.map((p) => `${p.name}${p.sample ? " (sample, not real work)" : ""}`).join(", ")}`,
  ].join("\n");
}

export function fallbackAnswer(question: string): AssistantReply {
  const q = question.toLowerCase();
  const contactLink = { label: "Contact", href: "/#contact" };
  const has = (...w: string[]) => w.some((x) => q.includes(x));

  if (has("skill", "tech", "stack", "know")) {
    return {
      answer: skillCategories.map((c) => `${c.name}: ${c.skills.join(", ")}.`).join(" "),
      links: [{ label: "Skills", href: "/#skills" }],
      source: "fallback",
    };
  }
  if (has("project", "work", "portfolio")) {
    return {
      answer: "Projects on this site are currently labelled samples until real work is added. See the projects section for the structure.",
      links: [{ label: "Projects", href: "/#projects" }],
      source: "fallback",
    };
  }
  if (has("company", "rsa", "founder", "owner")) {
    return {
      answer: `${profile.name} is the ${profile.company.role} of ${profile.company.name}. Detailed company information is not published.`,
      links: [{ label: "Founder", href: "/#founder" }, contactLink],
      source: "fallback",
    };
  }
  if (has("email", "phone", "call", "github", "reach")) {
    return {
      answer: [
        profile.contact.email && `Email: ${profile.contact.email}`,
        profile.contact.phone && `Phone: ${profile.contact.phone}`,
        profile.contact.github && `GitHub: ${profile.contact.github}`,
      ].filter(Boolean).join(" · "),
      links: [contactLink],
      source: "fallback",
    };
  }
  if (has("educat", "college", "degree", "bca", "study")) {
    return {
      answer: `${profile.education.degree}, ${profile.education.institution}, ${profile.education.period}.`,
      links: [{ label: "Resume", href: "/resume" }],
      source: "fallback",
    };
  }
  if (has("service", "hire", "offer", "price", "cost", "rate")) {
    return {
      answer: `Services: ${services.map((s) => s.name).join(", ")}. For pricing or availability, please get in touch.`,
      links: [{ label: "Services", href: "/#services" }, contactLink],
      source: "fallback",
    };
  }
  if (has("where", "location", "based", "experience", "years", "who")) {
    return {
      answer: `${profile.name} is a ${profile.shortTitle} based in ${profile.location} with ${profile.experienceYears} years of experience.`,
      links: [{ label: "About", href: "/#about" }],
      source: "fallback",
    };
  }
  return {
    answer: "I do not have verified information on that. Please use the contact form to ask directly.",
    links: [contactLink],
    source: "fallback",
  };
}
