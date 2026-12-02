import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { siteConfig as defaultSiteConfig } from '../data/siteConfig';
import { projects as defaultProjects, PROJECT_CATEGORIES } from '../data/projects';
import { api } from '../services/api';

const fallbackContent = {
  ...defaultSiteConfig,
  categories: PROJECT_CATEGORIES.filter((c) => c !== 'All'),
  stats: { useAutoCounts: true, customStats: [] },
  announcements: [],
  faqs: [],
  contact: {
    email: '',
    phone: '',
    address: `${defaultSiteConfig.school.name}, ${defaultSiteConfig.school.campus}`,
    importantLinks: [],
  },
};

const CmsContext = createContext(null);

export function CmsProvider({ children }) {
  const [content, setContent] = useState(fallbackContent);
  const [projects, setProjects] = useState(defaultProjects);
  const [teams, setTeams] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshPublicData = useCallback(async () => {
    try {
      const data = await api.getPublicBootstrap();
      if (data?.content) {
        setContent((prev) => ({ ...prev, ...data.content }));
      }
      if (Array.isArray(data?.projects)) {
        setProjects(data.projects);
      }
      if (Array.isArray(data?.teams)) {
        setTeams(data.teams);
      }
      if (Array.isArray(data?.members)) {
        setMembers(data.members);
      }
    } catch {
      // Keep fallback data if API is offline in static preview mode
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const categories = useMemo(() => {
    const list = Array.isArray(content.categories) && content.categories.length > 0
      ? content.categories
      : PROJECT_CATEGORIES.filter((c) => c !== 'All');
    return ['All', ...list];
  }, [content.categories]);

  const value = useMemo(
    () => ({
      content,
      projects,
      teams,
      members,
      categories,
      loading,
      refreshPublicData,
    }),
    [content, projects, teams, members, categories, loading, refreshPublicData]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
