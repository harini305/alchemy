import { contact } from '@/lib/content';

const ig = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2.8c2.5 0 2.8 0 3.8.1 2.6.1 3.8 1.3 3.9 3.9.1 1 .1 1.3.1 3.8v2.8c0 2.5 0 2.8-.1 3.8-.1 2.6-1.3 3.8-3.9 3.9-1 .1-1.3.1-3.8.1H9.2c-2.5 0-2.8 0-3.8-.1-2.6-.1-3.8-1.3-3.9-3.9-.1-1-.1-1.3-.1-3.8V9.6c0-2.5 0-2.8.1-3.8.1-2.6 1.3-3.8 3.9-3.9 1-.1 1.3-.1 3.8-.1H12Z" /></svg>;
const fb = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21.5v-8h2.7l.4-3.2h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.4v3.2h2.8v8h3.3Z" /></svg>;

export default function Footer() {
  const { ubud, uluwatu } = contact.locations;
  return (
    <footer className="footer">
      <a className="brand" href="#home" aria-label="Back to top">
        <span className="brand__mark" aria-hidden="true" />
        <span>© Alchemy Yoga &amp; Meditation Center</span>
      </a>
      <div className="footer__links">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <a href={`https://wa.me/${ubud.wa}`} target="_blank" rel="noopener noreferrer">Ubud {ubud.phone}</a>
        <a href={`https://wa.me/${uluwatu.wa}`} target="_blank" rel="noopener noreferrer">Uluwatu {uluwatu.phone}</a>
      </div>
      <div className="socials">
        <a href={ubud.instagram} target="_blank" rel="noopener noreferrer" aria-label="Ubud on Instagram">{ig}</a>
        <a href={ubud.facebook} target="_blank" rel="noopener noreferrer" aria-label="Ubud on Facebook">{fb}</a>
        <a href={uluwatu.instagram} target="_blank" rel="noopener noreferrer" aria-label="Uluwatu on Instagram">{ig}</a>
        <a href={uluwatu.facebook} target="_blank" rel="noopener noreferrer" aria-label="Uluwatu on Facebook">{fb}</a>
      </div>
    </footer>
  );
}
