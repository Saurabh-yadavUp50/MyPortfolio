import { Save } from 'lucide-react';
import { useState } from 'react';
import { aboutAPI } from '../../services/api';
import Button from '../common/Button';
import StatusBanner from './StatusBanner';

export default function AboutManager({ initialAbout, onSaved }) {
  const [heading, setHeading] = useState(initialAbout?.heading || '');
  const [description, setDescription] = useState(initialAbout?.description || '');
  const [objective, setObjective] = useState(initialAbout?.objective || '');
  const [learningJourney, setLearningJourney] = useState(
    initialAbout?.learningJourney || ''
  );
  const [interestsText, setInterestsText] = useState(
    (initialAbout?.interests || []).join(', ')
  );
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    try {
      await aboutAPI.update({
        heading: heading.trim(),
        description: description.trim(),
        objective: objective.trim(),
        learningJourney: learningJourney.trim(),
        interests: interestsText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setStatus({ type: 'success', message: 'About section updated successfully.' });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to update About section.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/75"
    >
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        About Section
      </h2>
      <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
        Edit your About heading, narrative, career objective, learning journey, and interests.
      </p>

      <StatusBanner status={status} />

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Heading *
          </label>
          <input
            type="text"
            required
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Introduction / Overview
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Career Objective
          </label>
          <textarea
            rows={3}
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Learning Journey
          </label>
          <textarea
            rows={3}
            value={learningJourney}
            onChange={(e) => setLearningJourney(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Interests / Focus Areas (comma-separated)
          </label>
          <input
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            placeholder="Data Analytics, Business Intelligence, SQL"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="mt-7 flex justify-end">
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save About Section'}
        </Button>
      </div>
    </form>
  );
}
