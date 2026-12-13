import { useCallback, useEffect, useState } from 'react';
import { defaultPortfolioData } from '../data/defaultPortfolio';
import {
  aboutAPI,
  educationAPI,
  portfolioAPI,
  profileAPI,
  projectsAPI,
  resumeAPI,
  settingsAPI,
  skillsAPI,
} from '../services/api';

const PORTFOLIO_CACHE_KEY = 'saurabh-portfolio-cache-v1';

function readCachedPortfolio() {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.profile) {
      return parsed;
    }
  } catch {
    // Ignore storage read/parse errors
  }
  return null;
}

function writeCachedPortfolio(payload) {
  try {
    localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function invalidatePortfolioCache() {
  try {
    localStorage.removeItem(PORTFOLIO_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function normalizePortfolioPayload({
  profile = null,
  about = null,
  education = [],
  skills = [],
  projects = [],
  resume = null,
  settings = null,
}) {
  const eduList = Array.isArray(education) ? education : [];
  const skillsList = Array.isArray(skills) ? skills : [];
  const projectsList = Array.isArray(projects) ? projects : [];

  const isEmptyDb =
    !profile &&
    eduList.length === 0 &&
    skillsList.length === 0 &&
    projectsList.length === 0;

  return {
    isEmptyDb,
    portfolio: {
      profile: profile || defaultPortfolioData.profile,
      about: about || defaultPortfolioData.about,
      education: eduList.length > 0 || !isEmptyDb ? eduList : defaultPortfolioData.education,
      skills: skillsList.length > 0 || !isEmptyDb ? skillsList : defaultPortfolioData.skills,
      projects: projectsList.length > 0 || !isEmptyDb ? projectsList : defaultPortfolioData.projects,
      resume: resume || null,
      settings: settings || defaultPortfolioData.settings,
    },
  };
}

async function fetchPortfolioFallback() {
  const results = await Promise.allSettled([
    profileAPI.get(),
    aboutAPI.get(),
    educationAPI.getAll(),
    skillsAPI.getAll(),
    projectsAPI.getAll(),
    resumeAPI.get(),
    settingsAPI.get(),
  ]);

  const anySucceeded = results.some((r) => r.status === 'fulfilled');
  if (!anySucceeded) {
    throw new Error('Failed to fetch portfolio data.');
  }

  const [
    profileRes,
    aboutRes,
    educationRes,
    skillsRes,
    projectsRes,
    resumeRes,
    settingsRes,
  ] = results;

  return {
    profile: profileRes.status === 'fulfilled' ? profileRes.value.data?.data || null : null,
    about: aboutRes.status === 'fulfilled' ? aboutRes.value.data?.data || null : null,
    education: educationRes.status === 'fulfilled' ? educationRes.value.data?.data || [] : [],
    skills: skillsRes.status === 'fulfilled' ? skillsRes.value.data?.data || [] : [],
    projects: projectsRes.status === 'fulfilled' ? projectsRes.value.data?.data || [] : [],
    resume: resumeRes.status === 'fulfilled' ? resumeRes.value.data?.data || null : null,
    settings: settingsRes.status === 'fulfilled' ? settingsRes.value.data?.data || null : null,
  };
}

export function usePortfolioData() {
  const [initialCache] = useState(() => readCachedPortfolio());
  const [data, setData] = useState(() => initialCache || defaultPortfolioData);
  const [hasCachedData, setHasCachedData] = useState(() => Boolean(initialCache));
  const [loading, setLoading] = useState(() => !initialCache);
  const [usingPlaceholder, setUsingPlaceholder] = useState(() => !initialCache);
  const [error, setError] = useState(null);

  const loadPortfolio = useCallback(async () => {
    try {
      let rawPayload;
      try {
        const res = await portfolioAPI.getAll();
        rawPayload = res.data?.data;
      } catch (bundleErr) {
        if (bundleErr?.response?.status === 404) {
          rawPayload = await fetchPortfolioFallback();
        } else {
          throw bundleErr;
        }
      }

      if (!rawPayload) {
        throw new Error('Empty portfolio response.');
      }

      const { isEmptyDb, portfolio } = normalizePortfolioPayload(rawPayload);
      setData(portfolio);
      setUsingPlaceholder(isEmptyDb);
      setHasCachedData(true);
      setError(null);
      if (!isEmptyDb) {
        writeCachedPortfolio(portfolio);
      }
    } catch (err) {
      setError(err?.message || 'Unable to sync latest portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return { data, loading, hasCachedData, usingPlaceholder, error, refresh: loadPortfolio };
}
