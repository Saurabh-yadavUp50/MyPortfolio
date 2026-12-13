import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AboutManager from '../../components/admin/AboutManager';
import EducationManager from '../../components/admin/EducationManager';
import MessagesManager from '../../components/admin/MessagesManager';
import OverviewPanel from '../../components/admin/OverviewPanel';
import ProfileManager from '../../components/admin/ProfileManager';
import ProjectsManager from '../../components/admin/ProjectsManager';
import ResumeManager from '../../components/admin/ResumeManager';
import SettingsManager from '../../components/admin/SettingsManager';
import SkillsManager from '../../components/admin/SkillsManager';
import Loader from '../../components/common/Loader';
import { useAuth } from '../../context/AuthContext';
import { invalidatePortfolioCache } from '../../hooks/usePortfolioData';
import AdminLayout from '../../layouts/AdminLayout';
import {
  aboutAPI,
  educationAPI,
  messagesAPI,
  profileAPI,
  projectsAPI,
  resumeAPI,
  settingsAPI,
  skillsAPI,
} from '../../services/api';

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [cmsData, setCmsData] = useState({
    profile: null,
    about: null,
    education: [],
    skills: [],
    projects: [],
    resume: null,
    messages: [],
    unreadCount: 0,
    settings: null,
  });

  const loadAll = useCallback(async () => {
    try {
      const [
        profileRes,
        aboutRes,
        eduRes,
        skillsRes,
        projectsRes,
        resumeRes,
        messagesRes,
        settingsRes,
      ] = await Promise.all([
        profileAPI.get(),
        aboutAPI.get(),
        educationAPI.getAll(),
        skillsAPI.getAll(),
        projectsAPI.getAll({ limit: 100 }),
        resumeAPI.get(),
        messagesAPI.getAll({ limit: 100 }),
        settingsAPI.get(),
      ]);

      setCmsData({
        profile: profileRes.data?.data || null,
        about: aboutRes.data?.data || null,
        education: eduRes.data?.data || [],
        skills: skillsRes.data?.data || [],
        projects: projectsRes.data?.data || [],
        resume: resumeRes.data?.data || null,
        messages: messagesRes.data?.data || [],
        unreadCount: messagesRes.data?.unreadCount || 0,
        settings: settingsRes.data?.data || null,
      });
      invalidatePortfolioCache();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadCount={cmsData.unreadCount}
      adminEmail={admin?.email}
      onLogout={handleLogout}
    >
      {loading ? (
        <Loader label="Loading dashboard data..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <OverviewPanel
              onNavigate={setActiveTab}
              stats={{
                projectsCount: cmsData.projects.length,
                skillsCount: cmsData.skills.length,
                educationCount: cmsData.education.length,
                unreadMessages: cmsData.unreadCount,
                profileConfigured: Boolean(cmsData.profile?.name),
                profileName: cmsData.profile?.name || '',
                resumeFilename: cmsData.resume?.filename || '',
              }}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileManager
              key={cmsData.profile?._id || 'new-profile'}
              initialProfile={cmsData.profile}
              onSaved={loadAll}
            />
          )}
          {activeTab === 'about' && (
            <AboutManager
              key={cmsData.about?._id || 'new-about'}
              initialAbout={cmsData.about}
              onSaved={loadAll}
            />
          )}
          {activeTab === 'education' && (
            <EducationManager items={cmsData.education} onSaved={loadAll} />
          )}
          {activeTab === 'skills' && (
            <SkillsManager items={cmsData.skills} onSaved={loadAll} />
          )}
          {activeTab === 'projects' && (
            <ProjectsManager items={cmsData.projects} onSaved={loadAll} />
          )}
          {activeTab === 'resume' && (
            <ResumeManager resume={cmsData.resume} onSaved={loadAll} />
          )}
          {activeTab === 'messages' && (
            <MessagesManager messages={cmsData.messages} onSaved={loadAll} />
          )}
          {activeTab === 'settings' && (
            <SettingsManager
              key={cmsData.settings?._id || 'new-settings'}
              initialSettings={cmsData.settings}
              onSaved={loadAll}
            />
          )}
        </>
      )}
    </AdminLayout>
  );
}
