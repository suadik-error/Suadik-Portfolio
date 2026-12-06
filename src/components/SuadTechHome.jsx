import { Braces, Globe2, Layers3, Smartphone } from "lucide-react";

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
            <p className="studio-hero__line">Custom websites, apps, and digital design.</p>
            <div className="studio-actions">
              <a className="button button--primary" href="#contact">Start a project</a>
              <a className="button studio-hero__secondary" href="#projects">Explore projects</a>
            </div>
          </div>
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

      <section className="studio-work" aria-labelledby="studio-work-title">
        <div className="studio-section studio-container">
          <div className="studio-section__heading">
            <div>
              <p className="studio-kicker">Portfolio</p>
              <h2 id="studio-work-title">Selected work</h2>
            </div>
            <a className="studio-link" href="#projects">All projects</a>
          </div>
          <div className="studio-work__list">
            {projects.slice(0, 3).map((project) => (
              <article className="studio-work__item" key={project.title}>
                <Braces size={22} aria-hidden="true" />
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                {project.href && (
                  <a className="studio-link" href={project.href} target="_blank" rel="noreferrer">
                    Open live demo
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="studio-section studio-container studio-founder" aria-labelledby="studio-founder-title">
        <img src="/suadik-profile.jpeg" alt="Suadik Husseini" loading="lazy" />
        <div>
          <p className="studio-kicker">About SuadTech</p>
          <h2 id="studio-founder-title">Meet Suadik Husseini</h2>
          <p>
            I am the developer and designer behind SuadTech. I work across web development, mobile apps,
            and graphic design, from the first prototype through deployment.
          </p>
          <a className="studio-link" href="#about">About Suadik</a>
        </div>
      </section>
    </>
  );
}
