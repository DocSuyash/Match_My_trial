'use client';

import Image from 'next/image';
import { useState } from 'react';
import SearchForm from '../components/SearchForm';
import StatusLegend from '../components/StatusLegend';
import TrialCard from '../components/TrialCard';
import AboutPanel from '../components/AboutPanel';

export default function HomePage() {
  const [form, setForm] = useState({
    condition: '',
    gender: '',
    ageGroup: '',
  });
  const [formError, setFormError] = useState('');
  const [trials, setTrials] = useState([]);
  const [infoMessage, setInfoMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSearchPerformed(false);

    if (!form.condition.trim() || !form.gender || !form.ageGroup) {
      setFormError('Please fill in condition, gender, and age group.');
      return;
    }

    setFormError('');
    setLoading(true);
    setErrorMessage('');
    setInfoMessage('');

    try {
      const params = new URLSearchParams({
        condition: form.condition.trim(),
        gender: form.gender,
        ageGroup: form.ageGroup,
      });

      const response = await fetch(`/api/trials?${params.toString()}`);
      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.message || 'Unable to fetch trials right now.');
      }

      const payload = await response.json();
      setTrials(payload.results ?? []);
      setInfoMessage(payload.message ?? '');
      setLastUpdated(payload.cachedAt ?? null);
      setSearchPerformed(true);
    } catch (error) {
      setErrorMessage(error.message);
      setTrials([]);
      setSearchPerformed(true);
    } finally {
      setLoading(false);
    }
  };

  const toggleAbout = () => setAboutOpen((value) => !value);

  return (
    <div className="app-shell">
      <AboutPanel isOpen={aboutOpen} toggle={toggleAbout} />
      <header className="hero">
        <Image
          src="/Match_My_trial_Logo.png"
          alt="Match My Trial logo"
          className="hero-logo"
          width={160}
          height={160}
          priority
        />
        <h1>Check eligibility for recruiting trials in India</h1>
        <SearchForm
          condition={form.condition}
          gender={form.gender}
          ageGroup={form.ageGroup}
          onFieldChange={handleFieldChange}
          onSubmit={handleSubmit}
          disabled={loading}
          errorMessage={formError}
        />
      </header>

      <main className="results-section">
        <StatusLegend />
        {loading ? <p className="info-text">Searching trials. Please wait…</p> : null}
        {errorMessage ? <p className="error-text">{errorMessage}</p> : null}
        {!loading && infoMessage ? <p className="info-text">{infoMessage}</p> : null}
        {!loading && lastUpdated ? (
          <p className="meta-text">Last updated: {new Date(lastUpdated).toLocaleString()}</p>
        ) : null}

        {searchPerformed && !loading && trials.length === 0 ? (
          <div className="empty-state">
            <h2>No matching trials yet</h2>
            <p>There were no results available. Please review your selections or try a related condition.</p>
          </div>
        ) : null}

        <div className="trial-results">
          {trials.map((trial) => (
            <TrialCard key={trial.nctId ?? trial.title} trial={trial} />
          ))}
        </div>
      </main>
    </div>
  );
}
