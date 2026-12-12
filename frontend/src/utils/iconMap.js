import {
  Atom,
  BarChart3,
  BookOpen,
  Braces,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  GitBranch,
  Globe,
  Layers,
  LineChart,
  Palette,
  PieChart,
  Server,
  Sparkles,
  Terminal,
} from 'lucide-react';

export const SKILL_ICON_MAP = {
  FileSpreadsheet,
  Database,
  Code2,
  BarChart3,
  PieChart,
  LineChart,
  Globe,
  Palette,
  Braces,
  Atom,
  GitBranch,
  Terminal,
  Server,
  Layers,
  Cpu,
  BookOpen,
  Sparkles,
};

export const SKILL_ICON_OPTIONS = Object.keys(SKILL_ICON_MAP);

export function getSkillIconComponent(iconName) {
  return SKILL_ICON_MAP[iconName] || Sparkles;
}

export function formatWhatsAppUrl(number, prefilledMessage = '') {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return '';
  const base = `https://wa.me/${digits}`;
  if (!prefilledMessage) return base;
  return `${base}?text=${encodeURIComponent(prefilledMessage)}`;
}

export function isValidSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
