'use client';

import Image from 'next/image';

export default function AboutPanel({ isOpen, toggle }) {
  return (
    <>
      {!isOpen ? (
        <button
          className="about-toggle"
          onClick={toggle}
          type="button"
          aria-expanded={isOpen}
          aria-controls="about-panel"
        >
          <span />
          <span />
          <span />
          <span className="about-label">About</span>
        </button>
      ) : null}

      <aside id="about-panel" className={`about-panel ${isOpen ? 'open' : ''}`}>
        <button className="about-close" onClick={toggle} type="button" aria-label="Close about panel">
          ×
        </button>
        <Image
          src="/Match_My_trial_Logo.png"
          alt="Match My Trial logo"
          className="about-logo"
          width={160}
          height={160}
          priority
        />
        <h2>ABOUT</h2>
        <p>
          Hi! I am Dr. Suyash Lokras — a dentist, public health professional, and vibe coder.
          I am on a road to create web and GenAI applications in the health space to improve
          health outcomes utilizing technology.
        </p>
        <h3>About app</h3>
        <p>Find the link in the GitHub repo below once published.</p>
        <p className="about-link-block">
          Want to connect or just say hi? Follow me on{' '}
          <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          .
        </p>
      </aside>
      {isOpen ? <div className="about-overlay" onClick={toggle} aria-hidden="true" /> : null}
    </>
  );
}
