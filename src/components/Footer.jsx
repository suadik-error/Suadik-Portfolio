export default function Footer() {
  const year = new Date().getFullYear();

  const socialLinks = [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-profile" },
    { label: "GitHub", href: "https://github.com/suadik-error" },
    { label: "Instagram", href: "https://www.instagram.com/your-profile" },
    { label: "X / Twitter", href: "https://x.com/your-profile" },
  ];

  return (
    <footer className="footer" aria-label="Footer">
      <div className="footer__inner">
        <div className="footer__summary">
          <p className="footer__brand">Suadik Husseini</p>
          <p className="footer__muted">
            Full-stack web and mobile developer crafting practical digital products for clients and growing ideas.
          </p>

          <div className="footer__links" aria-label="Footer links">
            <a className="footer__link" href="mailto:suadikhussein2323@gmail.com">Email</a>
            <a className="footer__link" href="/suadik-husseini-cv.pdf" download>
              Download CV
            </a>
          </div>
        </div>

        <div className="footer__card" aria-hidden="false">
          <h3>Social media</h3>
          <div className="footer__socials">
            {socialLinks.map(({ label, href }) => (
              <a
                className="footer__social"
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <span className="footer__muted">© {year} Suadik Husseini. Built with React • Responsive UI</span>
      </div>
    </footer>
  );
}

