import { Download, ExternalLink, FileText, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { getResumeDownloadUrl, getResumePreviewUrl, resumeAPI } from '../../services/api';
import Button from '../common/Button';
import StatusBanner from './StatusBanner';

export default function ResumeManager({ resume, onSaved }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState(null);

  const previewUrl = getResumePreviewUrl(resume);
  const downloadUrl = getResumeDownloadUrl(resume);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setStatus({ type: 'error', message: 'Please choose a PDF file first.' });
      return;
    }

    setStatus(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);
      await resumeAPI.upload(formData);
      setSelectedFile(null);
      setStatus({
        type: 'success',
        message: 'Resume PDF uploaded and set as active download.',
      });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to upload resume PDF.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    setStatus(null);
    setDeleting(true);
    try {
      await resumeAPI.remove();
      setStatus({ type: 'success', message: 'Active resume deleted.' });
      onSaved?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err?.response?.data?.message || 'Failed to delete resume.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleUpload}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/75"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Upload or Replace Resume (PDF)
        </h2>
        <p className="mt-1 mb-6 text-sm text-slate-500 dark:text-slate-400">
          Only PDF files up to 5 MB are accepted. Replacing automatically cleans up the previous file after upload succeeds.
        </p>

        <StatusBanner status={status} />

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/60 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Upload className="h-4.5 w-4.5" />
            {selectedFile ? selectedFile.name : 'Select PDF Resume'}
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <Button type="submit" disabled={uploading || !selectedFile}>
            {uploading ? 'Uploading...' : resume ? 'Replace Active Resume' : 'Upload Resume'}
          </Button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/75">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {resume ? resume.filename : 'No Active Resume'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {resume?.uploadedAt
                  ? `Uploaded on ${new Date(resume.uploadedAt).toLocaleString()}`
                  : 'Upload a PDF above to enable the public Download Resume button.'}
              </p>
            </div>
          </div>

          {resume && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in Tab
              </a>
              <a
                href={downloadUrl}
                download="Saurabh_Resume.pdf"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )}
        </div>

        {previewUrl && (
          <div className="mt-6 space-y-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
              <iframe
                key={previewUrl}
                src={previewUrl}
                title="Active Resume PDF Preview"
                className="h-[520px] w-full"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              If your mobile browser does not render embedded PDFs inline, use{' '}
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 underline hover:text-indigo-500 dark:text-indigo-400"
              >
                Open in Tab
              </a>{' '}
              or{' '}
              <a
                href={downloadUrl}
                download="Saurabh_Resume.pdf"
                className="font-semibold text-indigo-600 underline hover:text-indigo-500 dark:text-indigo-400"
              >
                Download
              </a>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
