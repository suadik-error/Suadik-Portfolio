import { Globe2, Layers3, Smartphone } from "lucide-react";
import ProjectArtwork from "./ProjectArtwork";

const focusAreas = [
  {
    title: "Web development",
    description: "Responsive websites, full-stack applications, and dashboards backed by reliable APIs.",
    Icon: Globe2,
  },
  {
    title: "Mobile development",
    description: "React Native apps and Android release support for products people use on the go.",
    Icon: Smartphone,
  },
  {
    title: "Design & deployment",
    description: "Digital design, deployment, and practical setup support to get your project live.",
    Icon: Layers3,
  },
];

export default function SuadTechHome({ projects }) {
  return (
    <>
      <section className="studio-hero" aria-labelledby="page-title">
        <div className="studio-container studio-hero__inner">
          <div className="studio-hero__copy">
            <p className="studio-kicker">Independent digital studio in Ghana</p>
            <h1 id="page-title">SuadTech</h1>
            <p className="studio-hero__line">Custom websites, mobile apps, and tools built for real workflows.</p>
          </div>
        </div>
      </section>

      <section className="studio-work" aria-labelledby="studio-work-title">
        <div className="studio-section studio-container">
          <div className="studio-section__heading">
            <h2 id="studio-work-title">Projects</h2>
            <a className="studio-link" href="#projects">Project review</a>
          </div>
          <ul className="studio-work__list">
            {projects.map((project) => (
              <li className={project.artwork ? "studio-work__item studio-work__item--illustrated" : "studio-work__item"} key={project.title}>
                <ProjectArtwork artwork={project.artwork} />
                <div className="studio-work__body">
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <p className="studio-work__stack">{project.stack.join(" / ")}</p>
                  {(project.href || project.codebase) && (
                    <div className="studio-work__links">
                      {project.href && (
                        <a className="studio-link" href={project.href} target="_blank" rel="noreferrer">
                          Live demo<span className="visually-hidden"> for {project.title}</span>
                        </a>
                      )}
                      {project.codebase && (
                        <a className="studio-link" href={project.codebase} target="_blank" rel="noreferrer">
                          Source code<span className="visually-hidden"> for {project.title}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="studio-section studio-container" aria-labelledby="studio-services-title">
        <div className="studio-section__heading">
          <div>
            <p className="studio-kicker">Services</p>
            <h2 id="studio-services-title">What I can build for you</h2>
          </div>
          <a className="studio-link" href="#services">All services</a>
        </div>
        <div className="studio-capabilities">
          {focusAreas.map((area) => (
            <article className="studio-capability" key={area.title}>
              <span className="studio-capability__icon"><area.Icon size={23} aria-hidden="true" /></span>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="studio-section studio-container studio-founder" aria-labelledby="studio-founder-title">
        <div>
          <p className="studio-kicker">About SuadTech</p>
          <h2 id="studio-founder-title">Meet Suadik Husseini</h2>
          <p>
            I am the developer and designer behind SuadTech. I work across web development, mobile apps,
            and graphic design, from the first prototype through deployment.
          </p>
          <div className="studio-founder__links">
            <a className="studio-link" href="#about">About Suadik</a>
            <a className="studio-link" href="#contact">Start a project</a>
          </div>
        </div>
      </section>
    </>
  );
}
