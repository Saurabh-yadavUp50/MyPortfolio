import { Save, Trash2, Upload, User } from 'lucide-react';
import { useState } from 'react';
import { getAssetUrl, profileAPI } from '../../services/api';
import Button from '../common/Button';
import StatusBanner from './StatusBanner';

export default function ProfileManager({ initialProfile, onSaved }) {
  const [name, setName] = useState(initialProfile?.name || 'Saurabh');
  const [greeting, setGreeting] = useState(initialProfile?.greeting || "Hello, I'm Saurabh");
  const [headline, setHeadline] = useState(initialProfile?.headline || '');
  const [introduction, setIntroduction] = useState(initialProfile?.introduction || '');
  const [animatedRolesText, setAnimatedRolesText] = useState(
    (initialProfile?.animatedRoles || [
      'BCA Student',
      'Aspiring Data Analyst',
      'Business Analyst',
      'Data Enthusiast',
      'React Developer',
    ]).join(', ')
  );
  const [socialLinks, setSocialLinks] = useState({
    github: initialProfile?.socialLinks?.github || '',
    linkedin: initialProfile?.socialLinks?.linkedin || '',
    twitter: initialProfile?.socialLinks?.twitter || '',
    instagram: initialProfile?.socialLinks?.instagram || '',
    kaggle: initialProfile?.socialLinks?.kaggle || '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    getAssetUrl(initialProfile?.profileImage?.url) || ''
  );
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setRemoveImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setRemoveImage(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('greeting', greeting.trim());
      formData.append('headline', headline.trim());
      formData.append('introduction', introduction.trim());
      const rolesArray = animatedRolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
      formData.append('animatedRoles', JSON.stringify(rolesArray));
      formData.append('socialLinks', JSON.stringify(socialLinks));
      if (selectedFile) {
        formData.append('profileImage', selectedFile);
      } else if (removeImage) {
        formData.append('removeImage', 'true');
      }

      const { data } = await profileAPI.update(formData);
      setSelectedFile(null);
      setRemoveImage(false);
      if (data?.data?.profileImage?.url) {
        setPreviewUrl(getAssetUrl(data.data.profileImage.url));
      }
      setStatus({ type: 'success', message: 'Profile updated successfully.' });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to update profile.',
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
        Hero &amp; Profile Details
      </h2>
      <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
        Update your hero greeting, animated roles, profile photo, and social links.
      </p>

      <StatusBanner status={status} />

      <div className="mb-6 flex flex-wrap items-center gap-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          {previewUrl ? (
            <img src={previewUrl} alt="Profile preview" className="h-full w-full object-cover" />
          ) : (
            <User className="h-8 w-8 text-slate-400" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Upload className="h-4 w-4" />
            Choose Photo (JPG/PNG/WEBP)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {previewUrl && (
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Photo
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Hero Greeting
          </label>
          <input
            type="text"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            placeholder="Hello, I'm Saurabh"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Headline
        </label>
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Introduction
        </label>
        <textarea
          rows={3}
          value={introduction}
          onChange={(e) => setIntroduction(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Animated Roles (comma-separated)
        </label>
        <input
          type="text"
          value={animatedRolesText}
          onChange={(e) => setAnimatedRolesText(e.target.value)}
          placeholder="BCA Student, Aspiring Data Analyst, Business Analyst"
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Social Links (include https://)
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
          {saving ? 'Saving Profile...' : 'Save Profile'}
        </Button>
      </div>
    </form>
  );
}
