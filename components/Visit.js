'use client';
import { useEffect, useRef, useState } from 'react';
import { contact } from '@/lib/content';
import { Horizon, img } from './ui';

const TOPICS = [
  'A class or class pass',
  'Recovery (sauna, cold & hot plunge)',
  '200hr Yoga Teacher Training',
  '300hr Yoga Teacher Training',
  '100hr Meditation Teacher Training',
  '200hr Meditation Teacher Training',
  'Alchemical Path modules',
  'Guest trainings',
  'Scholarships',
  'Events & workshops',
  'Something else',
];

export default function Visit() {
  const [form, setForm] = useState({ name: '', email: '', loc: 'ubud', topic: TOPICS[0], message: '' });
  const [topics, setTopics] = useState(TOPICS);
  const [err, setErr] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    const on = (e) => {
      const { topic, loc } = e.detail || {};
      if (topic) setTopics((t) => (t.includes(topic) ? t : [topic, ...TOPICS]));
      setForm((f) => ({ ...f, topic: topic || f.topic, loc: loc || f.loc }));
      setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 700);
    };
    window.addEventListener('aymc:enquire', on);
    return () => window.removeEventListener('aymc:enquire', on);
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const compose = () =>
    `Hello AYMC ${contact.locations[form.loc].name},\n\nI would like to ask about: ${form.topic}\n\n${form.message}\n\n${form.name}${form.email ? ` (${form.email})` : ''}`;

  const valid = () => {
    if (!form.name.trim()) { setErr('Please add your name.'); return false; }
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) { setErr('Please check your email address.'); return false; }
    setErr('');
    return true;
  };
  const sendWhatsApp = () => {
    if (!valid()) return;
    window.open(`https://wa.me/${contact.locations[form.loc].wa}?text=${encodeURIComponent(compose())}`, '_blank', 'noopener');
  };
  const sendEmail = (e) => {
    e.preventDefault();
    if (!valid()) return;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Enquiry: ${form.topic}`)}&body=${encodeURIComponent(compose())}`;
  };

  return (
    <section className="section section--dark fit visit" id="visit" aria-labelledby="visit-title">
      <div className="inner">
        <div className="visit__grid">
          <div className="visit__left">
            <div className="head-row">
              <Horizon />
              <h2 id="visit-title">Visit and enquire</h2>
            </div>
            <div className="locs">
              {Object.values(contact.locations).map((l) => (
                <div key={l.key} className="loc" data-reveal>
                  <div className="loc__photo"><img src={img(l.photo)} alt={l.alt} loading="lazy" /></div>
                  <h3>{l.title}</h3>
                  <address>{l.lines.map((x) => <span key={x}>{x}<br /></span>)}</address>
                  <div className="loc__links">
                    <a href={`https://wa.me/${l.wa}`} target="_blank" rel="noopener noreferrer">WhatsApp {l.phone}</a>
                    <a href={l.maps} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
                  </div>
                </div>
              ))}
            </div>
            <div className="visit__meta" data-reveal>
              <span>Email <a href={`mailto:${contact.email}`}>{contact.email}</a></span>
              <span>Alchemy yoga wear is available at both studios.</span>
            </div>
          </div>

          <form className="form" data-reveal onSubmit={sendEmail} noValidate aria-labelledby="form-title">
            <h3 id="form-title">Send us a message</h3>
            <p className="small">Your message opens in WhatsApp or your email app, addressed to the studio you choose.</p>
            <div className="form__two">
              <div className="field">
                <label htmlFor="f-name">Name</label>
                <input id="f-name" ref={nameRef} name="name" autoComplete="name" value={form.name} onChange={set('name')} required />
              </div>
              <div className="field">
                <label htmlFor="f-email">Email (optional)</label>
                <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} value={form.email} onChange={set('email')} />
              </div>
            </div>
            <div className="form__two">
              <div className="field">
                <label htmlFor="f-loc">Studio</label>
                <select id="f-loc" name="studio" value={form.loc} onChange={set('loc')}>
                  <option value="ubud">Ubud</option>
                  <option value="uluwatu">Uluwatu</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="f-topic">Topic</label>
                <select id="f-topic" name="topic" value={form.topic} onChange={set('topic')}>
                  {topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="field form__msg">
              <label htmlFor="f-msg">Message</label>
              <textarea id="f-msg" name="message" value={form.message} onChange={set('message')} rows={3} />
            </div>
            <p className="form__err" role="alert">{err}</p>
            <div className="row-ctas">
              <button type="button" className="btn btn--copper" onClick={sendWhatsApp}>Send on WhatsApp</button>
              <button type="submit" className="btn btn--ghost-dark">Send by email</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
