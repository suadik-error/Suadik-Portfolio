export default function Footer() {
  return (
    <footer className="studio-footer">
      <div className="studio-container studio-footer__inner">
        <div>
          <a className="studio-footer__brand" href="#home">SuadTech</a>
          <p>Web and mobile development, based in Ghana.</p>
        </div>
        <nav className="studio-footer__links" aria-label="Footer navigation">
          <a href="#projects">Projects</a>
          <a href="#recommendations">Recommendations</a>
          <a href="https://github.com/suadik-error" target="_blank" rel="noreferrer">GitHub</a>
          <a href="/suadik-husseini-cv.pdf" download>Download CV</a>
          <a href="mailto:suadikhussein2323@gmail.com">Email</a>
        </nav>
      </div>
      <div className="studio-container studio-footer__copyright">
        &copy; {new Date().getFullYear()} SuadTech
      </div>
    </footer>
  );
}

