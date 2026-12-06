import { useMemo, useState } from "react";

const profile = {
  name: "Suadik Husseini",
  location: "Ghana",
  phone: "+233 257 936 341",
  email: "suadikhussein2323@gmail.com",
  github: "github.com/suadik-error",
  summary:
    "Suadik Husseini is a mid-level full-stack developer based in Ghana. His work spans web and mobile development, system design, and real-time applications.",
  skills: {
    frontend: [
      "TypeScript",
      "React",
      "Next.js App Router",
      "Tailwind CSS",
      "TanStack Query",
      "React Hook Form",
    ],
    backend: ["Node.js", "NestJS", "Express", "REST APIs", "OpenAPI"],
    database: ["PostgreSQL", "MongoDB", "Redis"],
    tools: ["Git", "Docker", "GitHub Actions", "Jest", "Postman"],
    other: [
      "integration testing",
      "technical documentation",
    ],
  },
  experience:
    "Suadik has worked as a web developer and graphic designer at Intime Innovation Enterprise since 2022. He also contributed to a campus marketplace and a social publishing dashboard at Kredibble IT Limited.",
  architecture:
    "Suadik defines application modules, data models, and API contracts, then designs authentication and role-based permissions. For real-time features, he considers who can join, how access is revoked, and how users recover from disconnects. He verifies key workflows with integration tests.",
  education:
    "Suadik earned a Diploma in Computer Science from Paragon Executive Institute and completed full-stack web development training with SPtech Coders Academy.",
  projects: [
    "PlayArena, a gaming competition platform with leagues and real-time chat",
    "AI Class, a learning backend for documents, assignments, and live quizzes",
    "BexieMart, a campus marketplace mobile app",
  ],
  certifications: [
    "Full-Stack Web Development (MERN Stack)",
    "JavaScript Programming",
  ],
  interests: [
    "Web Application Development",
    "Technology Innovation",
    "Entrepreneurship",
    "Startups and Digital Businesses",
  ],
};

const quickPrompts = [
  "Tell me about Suadik",
  "What skills does he have?",
  "How does he design systems?",
  "Show work experience",
  "List projects",
  "How can I contact him?",
];

const defaultReply =
  "You can ask about Suadik's professional summary, technical skills, current role, education, projects, certifications, interests, or contact details.";

function buildReply(input) {
  const message = input.toLowerCase();

  if (
    message.includes("contact") ||
    message.includes("email") ||
    message.includes("phone")
  ) {
    return `You can reach ${profile.name} in ${profile.location} by phone at ${profile.phone}, by email at ${profile.email}, or on GitHub at ${profile.github}. He can work remotely on individual projects or with a full-stack team.`;
  }

  if (/architect|design systems?|system design|websocket|real.time|permission/.test(message)) {
    return profile.architecture;
  }

  if (
    message.includes("skill") ||
    message.includes("stack") ||
    message.includes("tech")
  ) {
    return `${profile.name}'s core strengths include frontend development with ${profile.skills.frontend.join(", ")}, backend development with ${profile.skills.backend.join(", ")}, database experience with ${profile.skills.database.join(", ")}, and workflow tools such as ${profile.skills.tools.join(", ")}. He also brings added value through ${profile.skills.other.join(", ")}.`;
  }

  if (
    message.includes("experience") ||
    message.includes("work") ||
    message.includes("job")
  ) {
    return profile.experience;
  }

  if (message.includes("project")) {
    return `Featured projects include ${profile.projects.join("; ")}. The Projects page has the full catalog.`;
  }

  if (
    message.includes("education") ||
    message.includes("study") ||
    message.includes("school")
  ) {
    return profile.education;
  }

  if (
    message.includes("certification") ||
    message.includes("certificate")
  ) {
    return `${profile.name} holds certifications in ${profile.certifications.join(
      " and "
    )}.`;
  }

  if (message.includes("interest")) {
    return `Current interests include ${profile.interests.join(", ")}.`;
  }

  if (message.includes("summary") || message.includes("about") || message.includes("suadik")) {
    return profile.summary;
  }

  return defaultReply;
}

export default function Chatbot() {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: `Hi, I'm the portfolio assistant. I can answer questions about ${profile.name}'s background, technical skills, work experience, projects, and contact details.`,
    },
  ]);
  const [input, setInput] = useState("");

  const visiblePrompts = useMemo(() => quickPrompts, []);

  function sendMessage(text) {
    const trimmed = text.trim();

    if (!trimmed) {
      return;
    }

    setMessages((current) => [
      ...current,
      { role: "user", text: trimmed },
      { role: "bot", text: buildReply(trimmed) },
    ]);
    setInput("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <section className="utility-card utility-card--chat">
      <div className="utility-card__header">
        <div>
          <p className="eyebrow">Portfolio assistant</p>
          <h2>Ask about experience, projects, strengths, education, or how to reach Suadik.</h2>
        </div>
        <span className="utility-card__badge">AI</span>
      </div>
      <p className="muted">
        The replies are written to sound natural, professional, and aligned with your portfolio profile.
      </p>

      <div className="chat-preview" aria-live="polite">
        {messages.map((message, index) => (
          <div
            className={`chat-bubble ${
              message.role === "bot" ? "chat-bubble--bot" : "chat-bubble--user"
            }`}
            key={`${message.role}-${index}`}
          >
            {message.text}
          </div>
        ))}
      </div>

      <div className="chat-prompt-list">
        {visiblePrompts.map((prompt) => (
          <button
            className="chat-chip"
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          className="chat-input"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask something about Suadik..."
        />
        <button className="button button--primary" type="submit">
          Send
        </button>
      </form>
    </section>
  );
}
