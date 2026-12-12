import { useCallback, useEffect, useState } from 'react';
import { defaultPortfolioData } from '../data/defaultPortfolio';
import {
  aboutAPI,
  educationAPI,
  profileAPI,
  projectsAPI,
  resumeAPI,
  settingsAPI,
  skillsAPI,
} from '../services/api';

export function usePortfolioData() {
  const [data, setData] = useState(defaultPortfolioData);
  const [loading, setLoading] = useState(true);
  const [usingPlaceholder, setUsingPlaceholder] = useState(false);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        profileAPI.get(),
        aboutAPI.get(),
        educationAPI.getAll(),
        skillsAPI.getAll(),
        projectsAPI.getAll(),
        resumeAPI.get(),
        settingsAPI.get(),
      ]);

      const [
        profileRes,
        aboutRes,
        educationRes,
        skillsRes,
        projectsRes,
        resumeRes,
        settingsRes,
      ] = results;

      const anySucceeded = results.some((r) => r.status === 'fulfilled');
      if (!anySucceeded) {
        setUsingPlaceholder(true);
        setData(defaultPortfolioData);
        return;
      }

      const profileVal =
        profileRes.status === 'fulfilled' && profileRes.value.data?.data
          ? profileRes.value.data.data
          : defaultPortfolioData.profile;

      const aboutVal =
        aboutRes.status === 'fulfilled' && aboutRes.value.data?.data
          ? aboutRes.value.data.data
          : defaultPortfolioData.about;

      const educationVal =
        educationRes.status === 'fulfilled' && Array.isArray(educationRes.value.data?.data)
          ? educationRes.value.data.data
          : defaultPortfolioData.education;

      const skillsVal =
        skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value.data?.data)
          ? skillsRes.value.data.data
          : defaultPortfolioData.skills;

      const projectsVal =
        projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value.data?.data)
          ? projectsRes.value.data.data
          : defaultPortfolioData.projects;

      const resumeVal =
        resumeRes.status === 'fulfilled'
          ? resumeRes.value.data?.data || null
          : null;

      const settingsVal =
        settingsRes.status === 'fulfilled' && settingsRes.value.data?.data
          ? settingsRes.value.data.data
          : defaultPortfolioData.settings;

      const isEmptyDb =
        profileRes.status === 'fulfilled' &&
        !profileRes.value.data?.data &&
        educationVal.length === 0 &&
        skillsVal.length === 0 &&
        projectsVal.length === 0;

      setUsingPlaceholder(isEmptyDb);
      setData({
        profile: profileVal,
        about: aboutVal,
        education: educationVal.length > 0 || !isEmptyDb ? educationVal : defaultPortfolioData.education,
        skills: skillsVal.length > 0 || !isEmptyDb ? skillsVal : defaultPortfolioData.skills,
        projects: projectsVal.length > 0 || !isEmptyDb ? projectsVal : defaultPortfolioData.projects,
        resume: resumeVal,
        settings: settingsVal,
      });
    } catch {
      setUsingPlaceholder(true);
      setData(defaultPortfolioData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return { data, loading, usingPlaceholder, refresh: loadPortfolio };
}
