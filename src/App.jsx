import { useCallback, useEffect, useState } from "react";
import { Code2, Menu, X } from "lucide-react";
import "./App.css";
import "./SuadTech.css";
import ThemeToggle from "./components/ThemeToggle";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import SuadTechHome from "./components/SuadTechHome";
import ProjectArtwork from "./components/ProjectArtwork";
import { useScrollMotion } from "./useScrollMotion";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const MAX_UPLOAD_BYTES = 45 * 1024 * 1024;
const MAX_SINGLE_FILE_BYTES = 8 * 1024 * 1024;

const pages = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "dashboard", label: "Dashboard" },
  { id: "recommendations", label: "Recommendations" },
  { id: "contact", label: "Contact" },
];

const projectTypeDefaults = {
  MERN: {
    frontendPath: "frontend",
    backendPath: "backend",
    frontendCommand: "npm run dev -- --host 0.0.0.0",
    backendCommand: "npm run dev",
    installCommand: "npm install",
    reviewUrl: "http://localhost:5174",
  },
  "React/Vite": {
    frontendPath: ".",
    backendPath: "",
    frontendCommand: "npm run dev -- --host 0.0.0.0",
    backendCommand: "",
    installCommand: "npm install",
    reviewUrl: "http://localhost:5174",
  },
  "Node API": {
    frontendPath: "",
    backendPath: ".",
    frontendCommand: "",
    backendCommand: "npm run dev",
    installCommand: "npm install",
    reviewUrl: "http://localhost:5001",
  },
  Other: {
    frontendPath: ".",
    backendPath: "",
    frontendCommand: "",
    backendCommand: "",
    installCommand: "npm install",
    reviewUrl: "http://localhost:5174",
  },
};

const services = [
  {
    title: "Full-stack web development",
    summary:
      "Responsive React and Next.js applications with typed interfaces, validated forms, and APIs backed by MongoDB or PostgreSQL.",
    details: ["React / Next.js", "TypeScript", "Node.js / NestJS"],
  },
  {
    title: "System design and APIs",
    summary:
      "Design application modules, data models, API contracts, and access controls for new products or existing codebases. Verify key workflows with integration tests.",
    details: ["Modular architecture", "REST / OpenAPI", "Authentication / RBAC"],
  },
  {
    title: "Real-time applications",
    summary:
      "Build messaging, live updates, screen sharing, and streaming workflows. Design for who can join, how access changes, and what happens when users disconnect.",
    details: ["WebSockets", "Socket.IO", "WebRTC"],
  },
  {
    title: "Mobile application support",
    summary:
      "React Native app development support, APK packaging, and release preparation for Android and app store workflows.",
    details: ["React Native", "APK builds", "Store deployment prep"],
  },
  {
    title: "Graphic design",
    summary:
      "Digital branding assets, product visuals, social graphics, and client-facing materials that support clear presentation.",
    details: ["Brand assets", "Social designs", "Product graphics"],
  },
  {
    title: "Documentation (Microsoft Office)",
    summary:
      "Well-structured Word documents, Excel trackers, PowerPoint decks, and polished PDF-ready business documents.",
    details: ["Microsoft Word", "Excel", "PowerPoint"],
  },
  {
    title: "Software installation",
    summary:
      "Setup support for productivity tools, developer environments, office software, and basic system configuration.",
    details: ["App setup", "Dev tools", "IT basics"],
  },
  {
    title: "Hosting and deployment",
    summary:
      "Prepare applications for deployment with repeatable builds, environment configuration, automated checks, and deployment documentation.",
    details: ["Docker / Compose", "GitHub Actions", "Vercel / Render"],
  },
];

const skillGroups = [
  {
    title: "Frontend",
    items: ["React", "Next.js App Router", "TypeScript", "Tailwind CSS", "TanStack Query", "Redux Toolkit", "React Hook Form", "Zod"],
  },
  {
    title: "Backend",
    items: ["Node.js", "NestJS", "Express", "REST APIs", "gRPC", "OpenAPI"],
  },
  {
    title: "Data and storage",
    items: ["PostgreSQL", "MongoDB", "Redis", "Mongoose", "TypeORM", "Prisma", "AWS S3", "Cloudflare R2"],
  },
  {
    title: "Architecture and access",
    items: ["Modular applications", "Event-driven design", "OAuth 2.0", "OpenID Connect", "Session management", "Role-based permissions"],
  },
  {
    title: "Real-time systems",
    items: ["WebSockets", "Socket.IO", "WebRTC", "Live messaging", "Screen sharing", "Streaming"],
  },
  {
    title: "Testing and delivery",
    items: ["Integration testing", "Jest", "Postman", "Git", "Docker", "GitHub Actions", "Technical documentation"],
  },
];

const projects = [
  {
    title: "PlayArena",
    artwork: {
      src: "/project-playarena.jpg",
      alt: "PlayArena logo in lime and white",
      isLogo: true,
    },
    stack: ["Next.js", "TypeScript", "MongoDB", "Socket.IO"],
    summary:
      "A gaming competition and community platform with leagues, match sessions, live scores, and real-time chat. It also includes private screen sharing and development work on one-to-many streaming.",
  },
  {
    title: "AI Class",
    artwork: {
      src: "/project-ai-class.jpg",
      alt: "Tablet with an illustrated quiz alongside printed worksheets",
      isIllustration: true,
    },
    stack: ["NestJS", "TypeScript", "PostgreSQL", "Redis", "Socket.IO"],
    summary:
      "The backend for a learning platform that manages courses, extracts text from uploaded documents, schedules assignments, supports live quizzes, and tracks learner progress.",
  },
  {
    title: "Suad Business Technology | Online Shopping and Delivery",
    artwork: {
      src: "/project-suad-commerce.jpg",
      alt: "Shipping parcels beside a laptop displaying an illustrated online store",
      isIllustration: true,
    },
    stack: ["React", "Next.js", "TypeScript", "Node.js", "Express.js", "MongoDB"],
    summary:
      "An online storefront where shoppers can browse products, manage a cart, and check out. The backend handles account authentication and product management.",
    href: "https://e-commerce-1-5umj.onrender.com",
    codebase: "https://github.com/suadik-error/E-Commerce",
  },
  {
    title: "Media Upload Web and Mobile Application",
    artwork: {
      src: "/project-media-upload.jpg",
      alt: "Illustrated media library and upload progress on a laptop",
      isIllustration: true,
    },
    stack: ["Node.js", "Express.js", "MongoDB", "React Native", "APK"],
    summary:
      "A system for uploading, storing, and sharing photos and videos. Users sign in to manage their uploads, and the backend stores media in MongoDB GridFS.",
  },
  {
    title: "BexieMart | Campus Marketplace",
    artwork: {
      src: "/project-bexiemart.jpg",
      alt: "Phone displaying an illustrated marketplace beside textbooks",
      isIllustration: true,
    },
    stack: ["React Native", "Expo", "TypeScript", "Paystack"],
    summary:
      "A mobile marketplace that connects university students with campus vendors. Students can browse and order products, and vendors can manage inventory and orders. I contributed to the app during my internship at Kredibble IT Limited.",
    codebase: "https://github.com/suadik-error/Bexiemart_new",
  },
  {
    title: "Social Media Multi-Upload Web System",
    artwork: {
      src: "/project-social-publishing.jpg",
      alt: "Illustrated publishing calendar and queued posts on a laptop",
      isIllustration: true,
    },
    stack: ["Web app", "Dashboard", "Workflow automation"],
    summary:
      "A dashboard for uploading and managing content across multiple social platforms from one place. I contributed to the project during my internship at Kredibble IT Limited.",
  },
  {
    title: "Ashaiman Hostels Website",
    artwork: {
      src: "/project-ashaiman-hostels.jpg",
      alt: "Illustration of a hostel room with beds and work desks",
      isIllustration: true,
    },
    stack: ["HTML", "CSS", "JavaScript"],
    summary:
      "A hostel website where visitors can compare room types, view the facilities, and fill out a booking request. It also explains how to pay by bank transfer, mobile money, or at the office.",
    codebase: "https://github.com/suadik-error/Hostel-Repo",
  },
  {
    title: "SuadTech Portfolio",
    artwork: {
      src: "/project-suadtech-portfolio.jpg",
      alt: "Illustrated portfolio with project entries on a laptop",
      isIllustration: true,
    },
    stack: ["React", "Vite", "Express"],
    summary:
      "My studio website brings together project descriptions, service details, and contact information. It includes a local dashboard for uploading and reviewing project codebases.",
    codebase: "https://github.com/suadik-error/Suadik-Portfolio",
  },
  {
    title: "BusiMeans Interns Website",
    artwork: {
      src: "/project-busimeans.jpg",
      alt: "Illustrated business website with service listings on a monitor",
      isIllustration: true,
    },
    stack: ["HTML", "CSS"],
    summary:
      "A team-built business website with home, about, services, and contact pages. I contributed image assets to the project.",
    codebase: "https://github.com/suadik-error/Busimeans-interns-website",
  },
  {
    title: "Global Opportunities",
    artwork: {
      src: "/project-global-opportunities.jpg",
      alt: "Illustrated mobile account screen and laptop admin dashboard",
      isIllustration: true,
    },
    stack: ["Expo", "Next.js", "Express", "Prisma"],
    summary:
      "A team project with a mobile app, an admin website, and an API. My contributions included changes to mobile sign-in and registration screens and the app's API integration.",
    codebase: "https://github.com/suadik-error/Global-Opportunities",
  },
];

const experience = [
  {
    role: "Software Development Intern",
    company: "Kredibble IT Limited",
    period: "February 2026 - June 2026",
    points: [
      "Assisted with an e-commerce mobile application for university students.",
      "Contributed to a web-based social media management system for multi-platform publishing.",
      "Supported feature implementation, testing, debugging, and usability improvements.",
    ],
  },
  {
    role: "Web Developer & Graphic Designer",
    company: "Intime Innovation Enterprise, Ghana",
    period: "2022 - Present",
    points: [
      "Design and develop responsive web applications with React, Next.js, TypeScript, HTML5, CSS3, and Tailwind CSS.",
      "Build and maintain backend systems with Node.js, Express.js, MongoDB, and Prisma.",
      "Create digital branding assets and graphic materials for product presentation and client communication.",
    ],
  },
];

const education = [
  {
    title: "Diploma in Computer Science",
    body: "Paragon Executive Institute, Ghana. Graduated October 2025.",
  },
  {
    title: "Full-Stack Web Development",
    body: "SPtech Coders Academy. Certificate issued September 2025.",
  },
  {
    title: "JavaScript Programming",
    body: "Self-paced online course.",
  },
];

const contactLinks = [
  {
    label: "Email",
    value: "suadikhussein2323@gmail.com",
    href: "mailto:suadikhussein2323@gmail.com",
  },
  {
    label: "Phone",
    value: "+233 257 936 341",
    href: "tel:+233257936341",
  },
  {
    label: "GitHub",
    value: "github.com/suadik-error",
    href: "https://github.com/suadik-error",
  },
];

function getInitialPage() {
  const hash = window.location.hash.replace("#", "");
  return pages.some((page) => page.id === hash) ? hash : "home";
}

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [activePage, setActivePage] = useState(getInitialPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const handleLocationChange = () => {
      setActivePage(getInitialPage());
      setMobileMenuOpen(false);
    };
    window.addEventListener("hashchange", handleLocationChange);
    window.addEventListener("popstate", handleLocationChange);
    return () => {
      window.removeEventListener("hashchange", handleLocationChange);
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activePage]);

  const { contentRef, progressRef } = useScrollMotion(activePage);

  return (
    <div className="app-shell suadtech">
      <header className="studio-header" onKeyDown={(event) => {
        if (event.key === "Escape" && mobileMenuOpen) {
          setMobileMenuOpen(false);
          event.currentTarget.querySelector(".studio-menu-toggle")?.focus();
        }
      }}>
        <div className="studio-header__inner studio-container">
          <a className="studio-brand" href="#home" aria-label="SuadTech home" onClick={() => setMobileMenuOpen(false)}>
            <span className="studio-brand__mark"><Code2 size={21} aria-hidden="true" /></span>
            <span>SuadTech</span>
          </a>

          <nav className={mobileMenuOpen ? "studio-nav is-open" : "studio-nav"} id="studio-nav" aria-label="Main navigation">
            {pages.filter((page) => page.id !== "recommendations" && page.id !== "dashboard").map((page) => (
              <a
                className={`studio-nav__link studio-nav__link--${page.id}`}
                key={page.id}
                href={`#${page.id}`}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={page.id === activePage ? "page" : undefined}
              >
                {page.label}
              </a>
            ))}
          </nav>

          <div className="studio-header__controls">
            <ThemeToggle
              theme={theme}
              onToggle={() => setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")}
            />
            <button
              className="studio-menu-toggle"
              type="button"
              onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="studio-nav"
            >
              {mobileMenuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div className="studio-scroll-progress" ref={progressRef} aria-hidden="true" />
      </header>

      <main ref={contentRef} className={activePage === "home" ? "studio-home" : "page-layout"} aria-labelledby="page-title">
        {activePage === "home" && <SuadTechHome projects={projects} />}
        {activePage === "about" && <AboutPage />}
        {activePage === "services" && <ServicesPage />}
        {activePage === "projects" && <ProjectsPage />}
        {activePage === "dashboard" && <DashboardAccess />}
        {activePage === "recommendations" && <RecommendationsPage />}
        {activePage === "contact" && <ContactPage />}
      </main>

      <Footer />
    </div>
  );
}

function ServicesPage() {
  return (
    <section className="content-view">
      <div className="section-heading">
        <p className="eyebrow">Services</p>
        <h1 id="page-title">Web, mobile, and design services</h1>
      </div>

      <div className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <h2>{service.title}</h2>
            <p>{service.summary}</p>
            <ul>
              {service.details.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="capability-panel">
        <div>
          <p className="eyebrow">Capabilities</p>
          <h2>Technical skills</h2>
        </div>
        <div className="skill-grid">
          {skillGroups.map((group) => (
            <article className="skill-card" key={group.title}>
              <h3>{group.title}</h3>
              <p>{group.items.join(", ")}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsPage() {
  return (
    <section className="content-view">
      <div className="section-heading">
        <p className="eyebrow">Projects</p>
        <h1 id="page-title">SuadTech projects</h1>
      </div>

      <div className="project-list">
        {projects.map((project) => (
          <article className="project-card" key={project.title}>
            <ProjectArtwork artwork={project.artwork} />
            <div>
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
            </div>
            <ul className="tag-list" aria-label={`${project.title} technologies`}>
              {project.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {(project.href || project.codebase) && <div className="project-card__actions">
              {project.href && (
                <a className="text-link" href={project.href} target="_blank" rel="noreferrer">
                  Open live project
                </a>
              )}
              {project.codebase && (
                <a className="text-link text-link--secondary" href={project.codebase} target="_blank" rel="noreferrer">
                  View codebase
                </a>
              )}
            </div>}
          </article>
        ))}
      </div>
    </section>
  );
}

async function requestDashboard(ownerKey, resource = "", options = {}) {
  const api = new URL(API_BASE_URL);
  if (api.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(api.hostname)) {
    throw new Error("Open the local SuadTech preview to use the dashboard.");
  }
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${ownerKey}`);
  let response;
  try {
    response = await fetch(new URL(`/api/projects${resource}`, api), { ...options, headers, redirect: "error" });
  } catch {
    throw new Error("Could not reach the local dashboard server.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(data.message || "Dashboard request failed."), { status: response.status });
  }
  return data;
}

function DashboardAccess() {
  const [keyInput, setKeyInput] = useState("");
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const signIn = async (event) => {
    event.preventDefault();
    const ownerKey = keyInput.trim();
    setKeyInput("");
    setError("");
    setSigningIn(true);
    try {
      const { projects } = await requestDashboard(ownerKey);
      if (!Array.isArray(projects)) {
        throw new Error("The dashboard API returned an unexpected response.");
      }
      setSession({ ownerKey, projects });
    } catch (error) {
      setError(error.status === 401 ? "That access key did not match." : error.message);
    } finally {
      setSigningIn(false);
    }
  };

  const dashboardRequest = useCallback(async (resource, options) => {
    try {
      return await requestDashboard(session.ownerKey, resource, options);
    } catch (error) {
      if (error.status === 401 || error.status === 403 || error.status === 503) {
        setSession(null);
        setError(error.message);
      }
      throw error;
    }
  }, [session]);

  if (session) {
    return <DashboardPage dashboardRequest={dashboardRequest} initialProjects={session.projects} onSignOut={() => setSession(null)} />;
  }

  const isLocalPreview = /^http:\/\/(?:localhost|127\.0\.0\.1):517[3-9]$/.test(window.location.origin);

  return (
    <section className="content-view dashboard-access">
      <div className="section-heading">
        <h1 id="page-title">Owner dashboard</h1>
      </div>
      {isLocalPreview ? <form className="dashboard-form" onSubmit={signIn}>
        <label className="form-field">
          <span>Owner access key</span>
          <input type="password" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="notice-text" role="alert">{error}</p>}
        <div className="dashboard-actions">
          <button className="button button--primary" type="submit" disabled={signingIn}>Sign in</button>
        </div>
      </form> : <p className="notice-text">The owner dashboard is available on the local SuadTech preview.</p>}
    </section>
  );
}

function DashboardPage({ dashboardRequest, initialProjects, onSignOut }) {
  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(() => createEmptyProjectForm());
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState("");
  const [projectDetails, setProjectDetails] = useState({});
  const [busyAction, setBusyAction] = useState("");
  const [message, setMessage] = useState("");

  const activeProject = projects.find((project) => project.id === activeProjectId);
  const activeDetail = activeProjectId ? projectDetails[activeProjectId] : null;
  const activeRuntime = activeDetail?.runtime || activeProject?.runtime;
  const activeFiles = activeDetail?.files || [];

  const loadProjectDetail = useCallback(async (projectId) => {
    if (!projectId) {
      return;
    }

    const data = await dashboardRequest(`/${encodeURIComponent(projectId)}`);

    setProjectDetails((currentDetails) => ({
      ...currentDetails,
      [projectId]: data,
    }));
  }, [dashboardRequest]);

  useEffect(() => {
    if (!activeProjectId && projects.length > 0) {
      setActiveProjectId(projects[0].id);
    }
  }, [activeProjectId, projects]);

  useEffect(() => {
    if (activeProjectId) {
      loadProjectDetail(activeProjectId).catch((error) => setMessage(error.message));
    }
  }, [activeProjectId, loadProjectDetail, projects.length]);

  const updateForm = (field, value) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  };

  const updateProjectType = (projectType) => {
    const defaults = projectTypeDefaults[projectType] || projectTypeDefaults.Other;

    setForm((currentForm) => ({
      ...currentForm,
      ...defaults,
      projectType,
      title: currentForm.title,
      summary: currentForm.summary,
      stack: currentForm.stack,
      codebaseUrl: currentForm.codebaseUrl,
      liveUrl: currentForm.liveUrl,
      localPath: currentForm.localPath,
      mongoUri: currentForm.mongoUri,
    }));
  };

  const refreshAfterChange = async (projectId = activeProjectId) => {
    const data = await dashboardRequest();
    setProjects(data.projects);
    if (projectId) {
      await loadProjectDetail(projectId);
    }
  };

  const submitProject = async (event) => {
    event.preventDefault();
    setBusyAction("save");
    setMessage("");

    try {
      const data = await dashboardRequest("", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      setActiveProjectId(data.project.id);
      setMessage("Project saved. You can install dependencies or run it for review.");
      await refreshAfterChange(data.project.id);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyAction("");
    }
  };

  const uploadProjectFolder = async () => {
    setBusyAction("upload");
    setMessage("");

    try {
      const uploadFiles = [];
      let totalBytes = 0;
      let skipped = 0;

      for (const file of Array.from(selectedFiles)) {
        const relativePath = file.webkitRelativePath || file.name;

        if (shouldSkipProjectFile(relativePath) || file.size > MAX_SINGLE_FILE_BYTES) {
          skipped += 1;
          continue;
        }

        if (totalBytes + file.size > MAX_UPLOAD_BYTES) {
          skipped += 1;
          continue;
        }

        uploadFiles.push({
          name: file.name,
          relativePath,
          encoding: "base64",
          content: await readFileAsBase64(file),
        });
        totalBytes += file.size;
      }

      if (uploadFiles.length === 0) {
        throw new Error("Choose a project folder with source files under the upload size limit.");
      }

      const data = await dashboardRequest("/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          files: uploadFiles,
        }),
      });

      setActiveProjectId(data.project.id);
      setSelectedFiles([]);
      setMessage(
        `Uploaded ${uploadFiles.length} file${uploadFiles.length === 1 ? "" : "s"} (${formatBytes(
          totalBytes
        )}). ${skipped} skipped.`
      );
      await refreshAfterChange(data.project.id);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyAction("");
    }
  };

  const runDashboardAction = async (projectId, action) => {
    setBusyAction(`${action}-${projectId}`);
    setMessage("");

    try {
      await dashboardRequest(`/${encodeURIComponent(projectId)}/${action}`, { method: "POST" });
      const labels = {
        install: "Dependency install finished.",
        start: "Project runner started.",
        stop: "Project runner stopped.",
      };
      setMessage(labels[action] || "Project action finished.");
      await refreshAfterChange(projectId);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyAction("");
    }
  };

  return (
    <section className="content-view dashboard-view">
      <div className="studio-section__heading">
        <div className="section-heading">
          <p className="eyebrow">Upload dashboard</p>
          <h1 id="page-title">Project dashboard</h1>
        </div>
        <button className="button button--secondary" type="button" onClick={onSignOut}>Sign out</button>
      </div>

      {message && <p className="notice-text notice-text--strong">{message}</p>}

      <div className="dashboard-grid">
        <form className="dashboard-panel dashboard-form" onSubmit={submitProject}>
          <div className="panel-heading">
            <p className="eyebrow">Project setup</p>
            <h2>Codebase details</h2>
          </div>

          <label className="form-field">
            <span>Project title</span>
            <input
              value={form.title}
              onChange={(event) => updateForm("title", event.target.value)}
              placeholder="Client dashboard, e-commerce API, upload app..."
              required
            />
          </label>

          <label className="form-field">
            <span>Summary</span>
            <textarea
              value={form.summary}
              onChange={(event) => updateForm("summary", event.target.value)}
              placeholder="What the project does and what the client should review."
              rows="4"
            />
          </label>

          <div className="form-grid">
            <label className="form-field">
              <span>Project type</span>
              <select value={form.projectType} onChange={(event) => updateProjectType(event.target.value)}>
                <option>MERN</option>
                <option>React/Vite</option>
                <option>Node API</option>
                <option>Other</option>
              </select>
            </label>

            <label className="form-field">
              <span>Tech stack</span>
              <input
                value={form.stack}
                onChange={(event) => updateForm("stack", event.target.value)}
                placeholder="React, Node.js, Express, MongoDB"
              />
            </label>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Codebase URL</span>
              <input
                value={form.codebaseUrl}
                onChange={(event) => updateForm("codebaseUrl", event.target.value)}
                placeholder="https://github.com/..."
              />
            </label>

            <label className="form-field">
              <span>Live URL</span>
              <input
                value={form.liveUrl}
                onChange={(event) => updateForm("liveUrl", event.target.value)}
                placeholder="https://project-demo.com"
              />
            </label>
          </div>

          <label className="form-field">
            <span>MongoDB URL</span>
            <input
              type="password"
              value={form.mongoUri}
              onChange={(event) => updateForm("mongoUri", event.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Local codebase path</span>
            <input
              value={form.localPath}
              onChange={(event) => updateForm("localPath", event.target.value)}
              placeholder="C:\\Users\\suadi\\Projects\\my-mern-app"
            />
          </label>

          <div className="form-grid">
            <label className="form-field">
              <span>Frontend folder</span>
              <input
                value={form.frontendPath}
                onChange={(event) => updateForm("frontendPath", event.target.value)}
                placeholder="frontend"
              />
            </label>

            <label className="form-field">
              <span>Backend folder</span>
              <input
                value={form.backendPath}
                onChange={(event) => updateForm("backendPath", event.target.value)}
                placeholder="backend"
              />
            </label>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Frontend run command</span>
              <input
                value={form.frontendCommand}
                onChange={(event) => updateForm("frontendCommand", event.target.value)}
                placeholder="npm run dev -- --host 0.0.0.0"
              />
            </label>

            <label className="form-field">
              <span>Backend run command</span>
              <input
                value={form.backendCommand}
                onChange={(event) => updateForm("backendCommand", event.target.value)}
                placeholder="npm run dev"
              />
            </label>
          </div>

          <div className="form-grid">
            <label className="form-field">
              <span>Install command</span>
              <input
                value={form.installCommand}
                onChange={(event) => updateForm("installCommand", event.target.value)}
                placeholder="npm install"
              />
            </label>

            <label className="form-field">
              <span>Review URL</span>
              <input
                value={form.reviewUrl}
                onChange={(event) => updateForm("reviewUrl", event.target.value)}
                placeholder="http://localhost:5174"
              />
            </label>
          </div>

          <div className="dashboard-actions">
            <button className="button button--primary" disabled={busyAction === "save"} type="submit">
              Save Project
            </button>
            <button
              className="button button--secondary"
              type="button"
              onClick={() => setForm(createEmptyProjectForm())}
            >
              Clear
            </button>
          </div>

          <div className="folder-upload">
            <label className="form-field">
              <span>Upload source folder</span>
              <input
                type="file"
                multiple
                webkitdirectory=""
                directory=""
                onChange={(event) => setSelectedFiles(event.target.files || [])}
              />
            </label>
            <p className="muted">
              Upload skips `.git`, `node_modules`, builds, `.env` files, and files over {formatBytes(MAX_SINGLE_FILE_BYTES)}.
            </p>
            <button
              className="button button--secondary"
              disabled={busyAction === "upload" || selectedFiles.length === 0}
              type="button"
              onClick={uploadProjectFolder}
            >
              Upload Folder
            </button>
          </div>
        </form>

        <div className="dashboard-panel project-runner">
          <div className="panel-heading">
            <p className="eyebrow">Runner</p>
            <h2>Local review controls</h2>
          </div>

          {projects.length === 0 ? (
            <p className="muted">No uploaded projects yet. Save a local path or upload a clean source folder to begin.</p>
          ) : (
            <>
              <div className="project-switcher" aria-label="Uploaded projects">
                {projects.map((project) => (
                  <button
                    className={project.id === activeProjectId ? "project-switch is-active" : "project-switch"}
                    key={project.id}
                    type="button"
                    onClick={() => setActiveProjectId(project.id)}
                  >
                    <strong>{project.title}</strong>
                    <span>{project.projectType || "Project"} | {project.runtime?.status || "stopped"}</span>
                  </button>
                ))}
              </div>

              {activeProject && (
                <article className="runner-detail">
                  <div className="runner-detail__header">
                    <div>
                      <h3>{activeProject.title}</h3>
                      <p className="muted">{activeProject.summary || "Ready for local review."}</p>
                    </div>
                    <span className={`status-pill status-pill--${activeRuntime?.status || "stopped"}`}>
                      {activeRuntime?.status || "stopped"}
                    </span>
                  </div>

                  <div className="runner-actions">
                    <button
                      className="button button--secondary"
                      disabled={busyAction === `install-${activeProject.id}`}
                      type="button"
                      onClick={() => runDashboardAction(activeProject.id, "install")}
                    >
                      Install
                    </button>
                    <button
                      className="button button--primary"
                      disabled={busyAction === `start-${activeProject.id}`}
                      type="button"
                      onClick={() => runDashboardAction(activeProject.id, "start")}
                    >
                      Run
                    </button>
                    <button
                      className="button button--secondary"
                      disabled={busyAction === `stop-${activeProject.id}`}
                      type="button"
                      onClick={() => runDashboardAction(activeProject.id, "stop")}
                    >
                      Stop
                    </button>
                    {activeProject.reviewUrl && (
                      <a className="button button--secondary" href={activeProject.reviewUrl} target="_blank" rel="noreferrer">
                        Review
                      </a>
                    )}
                  </div>

                  <dl className="runner-meta">
                    <div>
                      <dt>Code path</dt>
                      <dd>{activeProject.localPath || "No local path saved"}</dd>
                    </div>
                    <div>
                      <dt>Database</dt>
                      <dd>{activeProject.hasMongoUri ? "MongoDB URL saved for runner" : "Uses server .env MONGO_URI if available"}</dd>
                    </div>
                    <div>
                      <dt>Commands</dt>
                      <dd>
                        {activeProject.backendCommand || "No backend command"} / {activeProject.frontendCommand || "No frontend command"}
                      </dd>
                    </div>
                  </dl>

                  <div className="codebase-preview">
                    <h3>Codebase files</h3>
                    {activeFiles.length > 0 ? (
                      <ul className="code-file-list">
                        {activeFiles.slice(0, 48).map((file) => (
                          <li key={file.path}>
                            <span>{file.path}</span>
                            <small>{formatBytes(file.size)}</small>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="muted">No files found yet. Register a valid local path or upload a source folder.</p>
                    )}
                  </div>

                  <div className="runner-log-panel">
                    <h3>Runner logs</h3>
                    <pre className="runner-log">
                      {(activeRuntime?.task?.logs?.length
                        ? activeRuntime.task.logs
                        : activeRuntime?.logs
                      )?.join("\n") || "No logs yet."}
                    </pre>
                  </div>
                </article>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="content-view">
      <div className="section-heading">
        <p className="eyebrow">About me</p>
        <h1 id="page-title">About SuadTech</h1>
        <p className="hero-text">
          I am Suadik Husseini, a mid-level full-stack developer and designer based in Ghana. I build web and mobile applications, from responsive interfaces to APIs, data models, and real-time features.
        </p>
      </div>

      <div className="capability-panel">
        <div>
          <p className="eyebrow">Engineering</p>
          <h2>How I design systems</h2>
        </div>
        <div className="engineering-approach">
          <p>For new applications, I turn requirements into modules and define how they share data, expose APIs, and enforce permissions. In an existing codebase, I trace routes, shared layouts, APIs, and the build before changing a workflow.</p>
          <p>For live features such as messaging, screen sharing, and gameplay streaming, I work through how users connect, how access is granted or revoked, and what happens when a connection drops. I use integration tests to check key workflows as the application grows.</p>
        </div>
      </div>

      <div className="capability-panel">
        <div>
          <p className="eyebrow">Experience</p>
          <h2>My work background</h2>
        </div>
        <div className="timeline">
          {experience.map((item) => (
            <article className="timeline-card" key={`${item.role}-${item.company}`}>
              <div className="timeline-card__meta">
                <span>{item.period}</span>
                <strong>{item.company}</strong>
              </div>
              <div>
                <h2>{item.role}</h2>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="capability-panel">
        <div>
          <p className="eyebrow">Education</p>
          <h2>Training and learning</h2>
        </div>
        <div className="education-grid">
          {education.map((item) => (
            <article className="education-card" key={item.title}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="capability-panel">
        <div>
          <p className="eyebrow">AI assistant</p>
          <h2>Ask about my bio, experience, skills, projects, and how to reach me.</h2>
        </div>
        <Chatbot />
      </div>
    </section>
  );
}

function RecommendationsPage() {
  return (
    <section className="content-view">
      <div className="section-heading">
        <p className="eyebrow">Recommendations</p>
        <h1 id="page-title">Professional endorsements and trusted contact details that support my work.</h1>
        <p className="hero-text">
          This section is ready for future recommendations, testimonials, and partner references as your portfolio grows.
        </p>
      </div>

      <div className="recommendations-grid">
        <article className="recommendation-card">
          <p className="eyebrow">Coming soon</p>
          <h2>Recommendations</h2>
          <p className="muted">
            No Recommendations Yet.</p>
        </article>

        <article className="recommendation-card recommendation-card--highlight">
          <p className="eyebrow">Quick access</p>
          <h2>Contact and portfolio links</h2>
          <div className="contact-grid">
            {contactLinks.map((item) => (
              <a className="contact-link" href={item.href} target={item.label === "Email" || item.label === "Phone" ? undefined : "_blank"} rel={item.label === "Email" || item.label === "Phone" ? undefined : "noreferrer"} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </a>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function ContactPage() {
  return (
    <section className="contact-view">
      <div className="section-heading">
        <p className="eyebrow">Contact</p>
        <h1 id="page-title">Contact SuadTech</h1>
        <p className="muted">
          I work remotely on individual projects and with full-stack teams. Tell me about the application or system you are building.
        </p>
      </div>

      <div className="contact-grid">
        {contactLinks.map((item) => (
          <a className="contact-link" href={item.href} target={item.label === "Email" || item.label === "Phone" ? undefined : "_blank"} rel={item.label === "Email" || item.label === "Phone" ? undefined : "noreferrer"} key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </a>
        ))}
      </div>

      <div className="contact-actions">
        <a className="button button--primary" href="mailto:suadikhussein2323@gmail.com">
          Send Email
        </a>
        <a className="button button--secondary" href="/suadik-husseini-cv.pdf" target="_blank" rel="noreferrer">
          View CV
        </a>
      </div>
    </section>
  );
}

function createEmptyProjectForm() {
  return {
    title: "",
    summary: "",
    stack: "React, Node.js, Express, MongoDB",
    projectType: "MERN",
    codebaseUrl: "",
    liveUrl: "",
    localPath: "",
    mongoUri: "",
    ...projectTypeDefaults.MERN,
  };
}

function shouldSkipProjectFile(relativePath) {
  const normalizedPath = relativePath.replace(/\\/g, "/");
  const blockedSegments = [".git", "node_modules", "dist", "build", ".next", ".expo", "coverage"];
  const segments = normalizedPath.split("/");

  if (segments.some((segment) => blockedSegments.includes(segment))) {
    return true;
  }

  const filename = segments.at(-1) || "";
  return filename === ".env" || filename.startsWith(".env.");
}

async function readFileAsBase64(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";

  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }

  return window.btoa(binary);
}

function formatBytes(bytes = 0) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
