import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useCms } from '../../context/CmsContext';
import { useToast } from '../ToastContext';
import { ImageUploadField, TagInput, inputClass, labelClass } from '../components/AdminUI';

const TABS = [
  { id: 'brand', label: 'Brand & Hero' },
  { id: 'about', label: 'About, Sections & Stats' },
  { id: 'nav', label: 'Nav, Footer & Contact' },
  { id: 'announce', label: 'Announcements & FAQs' },
  { id: 'gallery', label: 'Gallery' },
];

export default function AdminContentPage() {
  const { refreshPublicData } = useCms();
  const { addToast } = useToast();

  const [tab, setTab] = useState('brand');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState('');

  const loadContent = useCallback(async () => {
    try {
      const res = await api.getAdminContent();
      setContent(res.content || {});
    } catch (err) {
      addToast(err.message || 'Failed to load site content', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const saveSection = async (key, value, label = key) => {
    setSavingKey(key);
    try {
      await api.updateContentSection(key, value);
      await refreshPublicData();
      addToast(`Saved ${label}`);
    } catch (err) {
      addToast(err.message || `Failed to save ${label}`, 'error');
    } finally {
      setSavingKey('');
    }
  };

  const updateKey = (key, updater) => {
    setContent((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  };

  if (loading || !content) {
    return (
      <div className="py-24 flex justify-center">
        <Loader2 className="w-6 h-6 text-[#FF5500] animate-spin" />
      </div>
    );
  }

  const school = content.school || {};
  const event = content.event || {};
  const about = content.about || { pillars: [] };
  const sections = content.sections || {};
  const stats = content.stats || { useAutoCounts: true, customStats: [] };
  const navigation = content.navigation || [];
  const footer = content.footer || {};
  const contact = content.contact || { importantLinks: [] };
  const announcements = content.announcements || [];
  const faqs = content.faqs || [];
  const gallery = content.gallery || [];
  const categories = content.categories || [];

  const SaveBtn = ({ sectionKey, value, label }) => (
    <button
      type="button"
      disabled={savingKey === sectionKey}
      onClick={() => saveSection(sectionKey, value, label)}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#ff6a1a] text-black text-xs sm:text-sm font-semibold disabled:opacity-60"
    >
      {savingKey === sectionKey ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Save className="w-3.5 h-3.5" />
      )}
      Save {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Website Content</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Edit headlines, school branding, About pillars, navigation, announcements, FAQs, contact info, and gallery.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#FF5500] text-black font-semibold'
                : 'bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BRAND & HERO */}
      {tab === 'brand' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">School Branding</h2>
              <SaveBtn sectionKey="school" value={school} label="Branding" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>School Name</label>
                <input
                  type="text"
                  value={school.name || ''}
                  onChange={(e) => updateKey('school', { ...school, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Campus / Location</label>
                <input
                  type="text"
                  value={school.campus || ''}
                  onChange={(e) => updateKey('school', { ...school, campus: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Short Header Badge</label>
                <input
                  type="text"
                  value={school.shortBadge || ''}
                  onChange={(e) => updateKey('school', { ...school, shortBadge: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <ImageUploadField
              label="School Logo (Optional)"
              value={school.logoPath || ''}
              onChange={(url) => updateKey('school', { ...school, logoPath: url || null })}
            />
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Hero Section & Event Info</h2>
              <SaveBtn sectionKey="event" value={event} label="Hero & Event" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Event Title</label>
                <input
                  type="text"
                  value={event.name || ''}
                  onChange={(e) => updateKey('event', { ...event, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Edition Badge Label</label>
                <input
                  type="text"
                  value={event.editionLabel || ''}
                  onChange={(e) => updateKey('event', { ...event, editionLabel: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Event Date</label>
                <input
                  type="text"
                  value={event.eventDate || ''}
                  onChange={(e) => updateKey('event', { ...event, eventDate: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Venue</label>
                <input
                  type="text"
                  value={event.venue || ''}
                  onChange={(e) => updateKey('event', { ...event, venue: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Hero Headline (one line per row)</label>
                <textarea
                  rows={3}
                  value={(event.heroHeadline || []).join('\n')}
                  onChange={(e) =>
                    updateKey('event', {
                      ...event,
                      heroHeadline: e.target.value.split('\n'),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Hero Subheadline</label>
                <textarea
                  rows={3}
                  value={event.heroSubheadline || ''}
                  onChange={(e) =>
                    updateKey('event', { ...event, heroSubheadline: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Primary CTA Text</label>
                <input
                  type="text"
                  value={event.ctaPrimary || ''}
                  onChange={(e) => updateKey('event', { ...event, ctaPrimary: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Secondary CTA Text</label>
                <input
                  type="text"
                  value={event.ctaSecondary || ''}
                  onChange={(e) => updateKey('event', { ...event, ctaSecondary: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <ImageUploadField
              label="Hero Backdrop Image"
              value={event.heroVisual || ''}
              onChange={(url) => updateKey('event', { ...event, heroVisual: url })}
            />
          </div>
        </div>
      )}

      {/* TAB 2: ABOUT, SECTION HEADINGS & STATS */}
      {tab === 'about' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">About NEEV Section</h2>
              <SaveBtn sectionKey="about" value={about} label="About NEEV" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Eyebrow</label>
                <input
                  type="text"
                  value={about.eyebrow || ''}
                  onChange={(e) => updateKey('about', { ...about, eyebrow: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Main Heading</label>
                <input
                  type="text"
                  value={about.heading || ''}
                  onChange={(e) => updateKey('about', { ...about, heading: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={about.description || ''}
                  onChange={(e) => updateKey('about', { ...about, description: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <label className={labelClass}>Key Pillars</label>
                <button
                  type="button"
                  onClick={() =>
                    updateKey('about', {
                      ...about,
                      pillars: [
                        ...(about.pillars || []),
                        {
                          index: String((about.pillars?.length || 0) + 1).padStart(2, '0'),
                          title: 'New Pillar',
                          description: '',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF5500]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Pillar
                </button>
              </div>
              {(about.pillars || []).map((pil, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08] space-y-2.5"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pil.index}
                      onChange={(e) => {
                        const copy = [...about.pillars];
                        copy[idx] = { ...pil, index: e.target.value };
                        updateKey('about', { ...about, pillars: copy });
                      }}
                      className="w-16 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111115] border border-zinc-300 dark:border-white/[0.1] font-mono text-xs"
                    />
                    <input
                      type="text"
                      value={pil.title}
                      onChange={(e) => {
                        const copy = [...about.pillars];
                        copy[idx] = { ...pil, title: e.target.value };
                        updateKey('about', { ...about, pillars: copy });
                      }}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateKey('about', {
                          ...about,
                          pillars: about.pillars.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={pil.description}
                    onChange={(e) => {
                      const copy = [...about.pillars];
                      copy[idx] = { ...pil, description: e.target.value };
                      updateKey('about', { ...about, pillars: copy });
                    }}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Section Headings & Tracks</h2>
              <div className="flex gap-2">
                <SaveBtn sectionKey="categories" value={categories} label="Tracks" />
                <SaveBtn sectionKey="sections" value={sections} label="Headings" />
              </div>
            </div>

            <TagInput
              label="Project Innovation Tracks"
              values={categories}
              onChange={(v) => updateKey('categories', v)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {['featured', 'explore', 'teams', 'gallery', 'faqs'].map((secKey) => {
                const sec = sections[secKey] || {};
                return (
                  <div
                    key={secKey}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08] space-y-2.5"
                  >
                    <p className="font-mono text-xs uppercase text-[#FF5500]">{secKey} section</p>
                    <input
                      type="text"
                      value={sec.eyebrow || ''}
                      onChange={(e) =>
                        updateKey('sections', {
                          ...sections,
                          [secKey]: { ...sec, eyebrow: e.target.value },
                        })
                      }
                      placeholder="Eyebrow"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={sec.heading || ''}
                      onChange={(e) =>
                        updateKey('sections', {
                          ...sections,
                          [secKey]: { ...sec, heading: e.target.value },
                        })
                      }
                      placeholder="Heading"
                      className={inputClass}
                    />
                    <textarea
                      rows={2}
                      value={sec.subheading || ''}
                      onChange={(e) =>
                        updateKey('sections', {
                          ...sections,
                          [secKey]: { ...sec, subheading: e.target.value },
                        })
                      }
                      placeholder="Subheading"
                      className={inputClass}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Hero Statistics & Counters</h2>
              <SaveBtn sectionKey="stats" value={stats} label="Counters" />
            </div>
            <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={stats.useAutoCounts !== false}
                onChange={(e) =>
                  updateKey('stats', { ...stats, useAutoCounts: e.target.checked })
                }
                className="accent-[#FF5500]"
              />
              Automatically compute live counts from published Projects, Tracks & Members
            </label>

            {stats.useAutoCounts === false && (
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateKey('stats', {
                      ...stats,
                      customStats: [
                        ...(stats.customStats || []),
                        { label: 'STAT LABEL', value: '00', subtext: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF5500]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Counter Tile
                </button>
                {(stats.customStats || []).map((st, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      value={st.label}
                      onChange={(e) => {
                        const copy = [...stats.customStats];
                        copy[idx] = { ...st, label: e.target.value };
                        updateKey('stats', { ...stats, customStats: copy });
                      }}
                      placeholder="Label"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={st.value}
                      onChange={(e) => {
                        const copy = [...stats.customStats];
                        copy[idx] = { ...st, value: e.target.value };
                        updateKey('stats', { ...stats, customStats: copy });
                      }}
                      placeholder="Value"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={st.subtext || ''}
                      onChange={(e) => {
                        const copy = [...stats.customStats];
                        copy[idx] = { ...st, subtext: e.target.value };
                        updateKey('stats', { ...stats, customStats: copy });
                      }}
                      placeholder="Optional subtext"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateKey('stats', {
                          ...stats,
                          customStats: stats.customStats.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg justify-self-start"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: NAVIGATION, FOOTER & CONTACT */}
      {tab === 'nav' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Navigation Menu Items</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateKey('navigation', [
                      ...navigation,
                      { label: 'New Link', href: '#faqs', visible: true },
                    ])
                  }
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
                <SaveBtn sectionKey="navigation" value={navigation} label="Navigation" />
              </div>
            </div>
            <div className="space-y-2.5">
              {navigation.map((item, idx) => (
                <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => {
                      const copy = [...navigation];
                      copy[idx] = { ...item, label: e.target.value };
                      updateKey('navigation', copy);
                    }}
                    placeholder="Label"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => {
                      const copy = [...navigation];
                      copy[idx] = { ...item, href: e.target.value };
                      updateKey('navigation', copy);
                    }}
                    placeholder="#section"
                    className={inputClass}
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs shrink-0 px-2">
                    <input
                      type="checkbox"
                      checked={item.visible !== false}
                      onChange={(e) => {
                        const copy = [...navigation];
                        copy[idx] = { ...item, visible: e.target.checked };
                        updateKey('navigation', copy);
                      }}
                      className="accent-[#FF5500]"
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateKey(
                        'navigation',
                        navigation.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Footer Content</h2>
              <SaveBtn sectionKey="footer" value={footer} label="Footer" />
            </div>
            <div>
              <label className={labelClass}>Footer Note</label>
              <textarea
                rows={2}
                value={footer.note || ''}
                onChange={(e) => updateKey('footer', { ...footer, note: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Copyright Line</label>
              <input
                type="text"
                value={footer.copyright || ''}
                onChange={(e) => updateKey('footer', { ...footer, copyright: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Contact Info & Important Links</h2>
              <SaveBtn sectionKey="contact" value={contact} label="Contact & Links" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  value={contact.email || ''}
                  onChange={(e) => updateKey('contact', { ...contact, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="text"
                  value={contact.phone || ''}
                  onChange={(e) => updateKey('contact', { ...contact, phone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Address</label>
                <input
                  type="text"
                  value={contact.address || ''}
                  onChange={(e) => updateKey('contact', { ...contact, address: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between">
                <label className={labelClass}>Important Links</label>
                <button
                  type="button"
                  onClick={() =>
                    updateKey('contact', {
                      ...contact,
                      importantLinks: [
                        ...(contact.importantLinks || []),
                        { label: 'School Portal', url: 'https://' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF5500]"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Link
                </button>
              </div>
              {(contact.importantLinks || []).map((lnk, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={lnk.label}
                    onChange={(e) => {
                      const copy = [...contact.importantLinks];
                      copy[idx] = { ...lnk, label: e.target.value };
                      updateKey('contact', { ...contact, importantLinks: copy });
                    }}
                    placeholder="Link Label"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={lnk.url}
                    onChange={(e) => {
                      const copy = [...contact.importantLinks];
                      copy[idx] = { ...lnk, url: e.target.value };
                      updateKey('contact', { ...contact, importantLinks: copy });
                    }}
                    placeholder="https://..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateKey('contact', {
                        ...contact,
                        importantLinks: contact.importantLinks.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ANNOUNCEMENTS & FAQS */}
      {tab === 'announce' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Live Announcements</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateKey('announcements', [
                      ...announcements,
                      {
                        id: `ann-${Date.now()}`,
                        badge: 'LIVE',
                        title: 'Event Announcement',
                        message: '',
                        link: '',
                        active: true,
                      },
                    ])
                  }
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Announcement
                </button>
                <SaveBtn sectionKey="announcements" value={announcements} label="Announcements" />
              </div>
            </div>
            {announcements.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No announcements yet. Active announcements appear cleanly at the top of the Hero section.
              </p>
            ) : (
              <div className="space-y-3">
                {announcements.map((ann, idx) => (
                  <div
                    key={ann.id}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08] space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={ann.badge || ''}
                        onChange={(e) => {
                          const copy = [...announcements];
                          copy[idx] = { ...ann, badge: e.target.value };
                          updateKey('announcements', copy);
                        }}
                        placeholder="Badge (e.g., LIVE)"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={ann.title || ''}
                        onChange={(e) => {
                          const copy = [...announcements];
                          copy[idx] = { ...ann, title: e.target.value };
                          updateKey('announcements', copy);
                        }}
                        placeholder="Announcement title"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={ann.link || ''}
                        onChange={(e) => {
                          const copy = [...announcements];
                          copy[idx] = { ...ann, link: e.target.value };
                          updateKey('announcements', copy);
                        }}
                        placeholder="Optional link (#projects or URL)"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={ann.message || ''}
                        onChange={(e) => {
                          const copy = [...announcements];
                          copy[idx] = { ...ann, message: e.target.value };
                          updateKey('announcements', copy);
                        }}
                        placeholder="Short announcement details"
                        className={inputClass}
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs shrink-0">
                        <input
                          type="checkbox"
                          checked={ann.active}
                          onChange={(e) => {
                            const copy = [...announcements];
                            copy[idx] = { ...ann, active: e.target.checked };
                            updateKey('announcements', copy);
                          }}
                          className="accent-[#FF5500]"
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateKey(
                            'announcements',
                            announcements.filter((_, i) => i !== idx)
                          )
                        }
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold">Frequently Asked Questions (FAQs)</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateKey('faqs', [
                      ...faqs,
                      {
                        id: `faq-${Date.now()}`,
                        question: 'New Question?',
                        answer: '',
                        published: true,
                        sortOrder: faqs.length,
                      },
                    ])
                  }
                  className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] text-xs font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
                <SaveBtn sectionKey="faqs" value={faqs} label="FAQs" />
              </div>
            </div>

            {faqs.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No FAQs added yet. Published FAQs automatically render in the Visitor Guide section.
              </p>
            ) : (
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08] space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const copy = [...faqs];
                          copy[idx] = { ...faq, question: e.target.value };
                          updateKey('faqs', copy);
                        }}
                        placeholder="Question"
                        className={inputClass}
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs shrink-0 px-2">
                        <input
                          type="checkbox"
                          checked={faq.published !== false}
                          onChange={(e) => {
                            const copy = [...faqs];
                            copy[idx] = { ...faq, published: e.target.checked };
                            updateKey('faqs', copy);
                          }}
                          className="accent-[#FF5500]"
                        />
                        Published
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateKey(
                            'faqs',
                            faqs.filter((_, i) => i !== idx)
                          )
                        }
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const copy = [...faqs];
                        copy[idx] = { ...faq, answer: e.target.value };
                        updateKey('faqs', copy);
                      }}
                      placeholder="Answer"
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: GALLERY */}
      {tab === 'gallery' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold">Exhibition Gallery Highlights</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  updateKey('gallery', [
                    ...gallery,
                    {
                      id: `gal-${Date.now()}`,
                      title: 'New Highlight',
                      category: 'Showcase',
                      caption: '',
                      image: '/images/exhibition-hero.jpg',
                      span: 'lg:col-span-1 lg:row-span-1',
                      published: true,
                      sortOrder: gallery.length,
                    },
                  ])
                }
                className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] text-xs font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Gallery Item
              </button>
              <SaveBtn sectionKey="gallery" value={gallery} label="Gallery" />
            </div>
          </div>

          <div className="space-y-4">
            {gallery.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090B] border border-zinc-200 dark:border-white/[0.08] space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => {
                        const copy = [...gallery];
                        const [m] = copy.splice(idx, 1);
                        copy.splice(idx - 1, 0, m);
                        updateKey(
                          'gallery',
                          copy.map((g, i) => ({ ...g, sortOrder: i }))
                        );
                      }}
                      className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === gallery.length - 1}
                      onClick={() => {
                        const copy = [...gallery];
                        const [m] = copy.splice(idx, 1);
                        copy.splice(idx + 1, 0, m);
                        updateKey(
                          'gallery',
                          copy.map((g, i) => ({ ...g, sortOrder: i }))
                        );
                      }}
                      className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-white/[0.08] disabled:opacity-25"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono text-xs text-zinc-500 ml-1">#{idx + 1}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 text-xs">
                      <input
                        type="checkbox"
                        checked={item.published !== false}
                        onChange={(e) => {
                          const copy = [...gallery];
                          copy[idx] = { ...item, published: e.target.checked };
                          updateKey('gallery', copy);
                        }}
                        className="accent-[#FF5500]"
                      />
                      Published
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateKey(
                          'gallery',
                          gallery.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const copy = [...gallery];
                      copy[idx] = { ...item, title: e.target.value };
                      updateKey('gallery', copy);
                    }}
                    placeholder="Title"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => {
                      const copy = [...gallery];
                      copy[idx] = { ...item, category: e.target.value };
                      updateKey('gallery', copy);
                    }}
                    placeholder="Category"
                    className={inputClass}
                  />
                  <select
                    value={item.span || 'lg:col-span-1 lg:row-span-1'}
                    onChange={(e) => {
                      const copy = [...gallery];
                      copy[idx] = { ...item, span: e.target.value };
                      updateKey('gallery', copy);
                    }}
                    className={inputClass}
                  >
                    <option value="lg:col-span-1 lg:row-span-1">Standard Tile (1x1)</option>
                    <option value="lg:col-span-2 lg:row-span-2">Featured Wide Tile (2x2)</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) => {
                    const copy = [...gallery];
                    copy[idx] = { ...item, caption: e.target.value };
                    updateKey('gallery', copy);
                  }}
                  placeholder="Caption"
                  className={inputClass}
                />

                <ImageUploadField
                  label="Gallery Image"
                  value={item.image}
                  onChange={(url) => {
                    const copy = [...gallery];
                    copy[idx] = { ...item, image: url };
                    updateKey('gallery', copy);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
