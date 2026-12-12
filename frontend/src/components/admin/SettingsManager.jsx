import { Save } from 'lucide-react';
import { useState } from 'react';
import { settingsAPI } from '../../services/api';
import Button from '../common/Button';
import StatusBanner from './StatusBanner';

export default function SettingsManager({ initialSettings, onSaved }) {
  const [contactEmail, setContactEmail] = useState(initialSettings?.contactEmail || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings?.whatsappNumber || ''
  );
  const [footerText, setFooterText] = useState(
    initialSettings?.footerText || '© 2026 Saurabh Portfolio. Built with MERN Stack.'
  );
  const [socialLinks, setSocialLinks] = useState({
    github: initialSettings?.socialLinks?.github || '',
    linkedin: initialSettings?.socialLinks?.linkedin || '',
    twitter: initialSettings?.socialLinks?.twitter || '',
    instagram: initialSettings?.socialLinks?.instagram || '',
    kaggle: initialSettings?.socialLinks?.kaggle || '',
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);
    try {
      await settingsAPI.update({
        contactEmail: contactEmail.trim(),
        whatsappNumber: whatsappNumber.trim(),
        footerText: footerText.trim(),
        socialLinks,
      });
      setStatus({ type: 'success', message: 'Website settings updated.' });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to save settings.',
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
        Website Settings
      </h2>
      <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
        Configure public contact email, WhatsApp redirect number, social links, and footer text.
      </p>

      <StatusBanner status={status} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Contact Email
          </label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="saurabh@example.com"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            WhatsApp Number (with country code, digits only)
          </label>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="919876543210"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Footer Copyright / Text
        </label>
        <input
          type="text"
          value={footerText}
          onChange={(e) => setFooterText(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Footer Social Links (include https://)
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {Object.keys(socialLinks).map((key) => (
            <div key={key}>
              <label className="block text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {key}
              </label>
              <input
                type="url"
                value={socialLinks[key]}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, [key]: e.target.value }))
                }
                placeholder={`https://${key}.com/username`}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 flex justify-end">
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  );
}
