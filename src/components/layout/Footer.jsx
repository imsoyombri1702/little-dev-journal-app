import { BriefcaseBusiness, CodeXml, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-contact">
        <span className="footer-label">Get in touch</span>
        <div className="footer-socials">
          <a href="#" className="footer-social-link" aria-label="LinkedIn">
            <BriefcaseBusiness size={24} />
          </a>
          <a href="#" className="footer-social-link" aria-label="GitHub">
            <CodeXml size={24} />
          </a>
          <a href="#" className="footer-social-link" aria-label="Email">
            <Mail size={24} />
          </a>
        </div>
      </div>
      <a href="/" className="footer-home">
        Home page
      </a>
    </footer>
  );
}