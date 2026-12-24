import { ArrowUp, Mail } from 'lucide-react';
export const email = 'contact.eshwar.msg@gmail.com';
export const github = 'https://github.com/Eshwar-Tamminidi';
export function Socials() {
  return (
    <div className="socials">
      <a href={github} className="circle glass" target="_blank" rel="noreferrer" aria-label="GitHub">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .5a12 12 0 0 0-3.8 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.41-4.04-1.41-.55-1.4-1.34-1.77-1.34-1.77-1.09-.75.08-.74.08-.74 1.21.09 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.53.12-3.18 0 0 1.01-.33 3.3 1.23a11.52 11.52 0 0 1 6.01 0c2.29-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.18a4.65 4.65 0 0 1 1.24 3.22c0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.11.82 2.24v3.29c0 .32.22.69.83.58A12 12 0 0 0 12 .5Z" />
        </svg>
      </a>
      <a
        href="https://www.linkedin.com/in/eshwar-chowdary-t-38a655298/"
        className="circle glass"
        target="_blank"
        rel="noreferrer"
        aria-label="LinkedIn"
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8.1 19H5.05V9.48H8.1ZM6.57 8.2a1.76 1.76 0 1 1 .01-3.52 1.76 1.76 0 0 1-.01 3.52ZM19 19h-3.02v-4.65c0-1.11 0-2.54-1.55-2.54-1.56 0-1.79 1.21-1.79 2.46V19H9.62V9.48h2.9v1.3h.04c.4-.76 1.39-1.56 2.87-1.56 3.07 0 3.57 2.02 3.57 4.65Z" />
        </svg>
      </a>
      <a className="circle glass" href={'mailto:' + email} aria-label="Email">
        <Mail />
      </a>
    </div>
  );
}
export function Footer() {
  return (
    <footer className="wrap">
      <span>© {new Date().getFullYear()} Eshwar Chowdary T</span>
      <div className="foot-links">
        <a href="#education">Education</a>
        <a href="#certifications">Certifications</a>
        <a href="#contact">Contact</a>
      </div>
      <a href="#home">
        Back to top <ArrowUp size={16} />
      </a>
    </footer>
  );
}
