import React, { useState } from 'react';
import {
  Cloud,
  HardDrive,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { UGANDA_HOTLINES } from '../data/content';
import { sanitizeExternalUrl } from '../lib/security';
import type { DirectoryHotline, EmergencyContact, Language } from '../types/app';

interface ContactsViewProps {
  language: Language;
  contacts: EmergencyContact[];
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => Promise<void>;
  onDeleteContact: (id: string) => Promise<void>;
  onSetPrimary: (id: string) => Promise<void>;
  onShareLocationToContact: (contact: EmergencyContact) => void;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  language,
  contacts,
  onAddContact,
  onDeleteContact,
  onSetPrimary,
  onShareLocationToContact,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [formError, setFormError] = useState('');
  const [hotlineFilter, setHotlineFilter] = useState<'all' | DirectoryHotline['category']>('all');
  const [hotlineQuery, setHotlineQuery] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName || cleanName.length > 80) {
      setFormError(language === 'lg' ? 'Yingiza erinnya ettuufu.' : 'Please enter a valid contact name.');
      return;
    }
    if (!/^[+0-9*# ()-]{4,30}$/.test(cleanPhone)) {
      setFormError(
        language === 'lg' ? 'Yingiza nnamba y’essimu entuufu.' : 'Please enter a valid phone number.'
      );
      return;
    }
    setFormError('');
    await onAddContact({
      name: cleanName,
      phone: cleanPhone,
      relationship: relationship.trim().slice(0, 40) || 'Family',
      isPrimary: contacts.length === 0,
      createdAt: Date.now(),
    });
    setName('');
    setPhone('');
  };

  const filteredHotlines = UGANDA_HOTLINES.filter((h) => {
    if (hotlineFilter !== 'all' && h.category !== hotlineFilter) return false;
    const q = hotlineQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      h.name.en.toLowerCase().includes(q) ||
      h.name.lg.toLowerCase().includes(q) ||
      h.organization.en.toLowerCase().includes(q) ||
      h.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
      (h.secondaryPhone || '').replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
      h.notes.en.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'lg' ? 'Nnamba ez’amangu ne Legal Aid' : 'Contacts & Legal Aid'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === 'lg'
            ? 'Teekawo ab’omu maka bo b’osooka okuyita n’ennamba za Uganda ez’obweereere.'
            : 'Personal trusted contacts for SOS alerts plus verified Uganda emergency and toll-free legal aid hotlines.'}
        </p>
      </div>

      {/* Personal Emergency Contacts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {language === 'lg' ? 'Gattako omuntu omwesige' : 'Add trusted contact'}
          </h2>
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Erinnya' : 'Full name'}
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'lg' ? 'Ekyokulabirako: Sarah Nakato' : 'e.g., Sarah Nakato'}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-sm"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Nnamba y’essimu' : 'Phone number'}
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+256 700 000 000"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-sm font-mono tabular-nums"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Akakwate' : 'Relationship'}
            </span>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-sm"
            >
              <option value="Family">{language === 'lg' ? 'W’omu maka' : 'Family'}</option>
              <option value="Lawyer">{language === 'lg' ? 'Munnamateeka' : 'Lawyer'}</option>
              <option value="Friend">{language === 'lg' ? 'Mukwano' : 'Trusted Friend'}</option>
              <option value="Community">{language === 'lg' ? 'LC / Ekitundu' : 'Community / LC'}</option>
            </select>
          </label>
          {formError && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">
              {formError}
            </p>
          )}
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            {language === 'lg' ? 'Tereka omuntu' : 'Save contact'}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {language === 'lg' ? 'Abantu bo ab’amangu' : 'Your emergency circle'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {contacts.length}
            </span>
          </div>

          {contacts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {language === 'lg' ? 'Tewali bantu batereseddwa' : 'No personal contacts added yet'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg'
                  ? 'Gattako ab’omu maka oba munnamateeka bafune obubaka bwa SOS mangu.'
                  : 'Add at least one family member or lawyer so your SOS alert pre-fills their numbers.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#1E2733] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] overflow-hidden">
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {contact.name}
                      </h3>
                      {contact.isPrimary && (
                        <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                          {language === 'lg' ? '· Omusooka' : '· Primary'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span className="font-mono tabular-nums">{contact.phone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{contact.relationship}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        {contact.syncStatus === 'synced' ? (
                          <Cloud className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <HardDrive className="w-3 h-3 text-slate-400" />
                        )}
                        {contact.syncStatus === 'synced'
                          ? language === 'lg'
                            ? 'Cloud'
                            : 'Synced'
                          : language === 'lg'
                          ? 'Ku ssimu'
                          : 'Local'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${contact.phone.replace(/[^+0-9]/g, '')}`}
                      className="min-h-[40px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {language === 'lg' ? 'Kuba' : 'Call'}
                    </a>
                    <button
                      onClick={() => onShareLocationToContact(contact)}
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                      {language === 'lg' ? 'Ekifo' : 'Share GPS'}
                    </button>
                    {!contact.isPrimary && (
                      <button
                        onClick={() => onSetPrimary(contact.id)}
                        className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-[#1E2733] hover:text-amber-500 flex items-center justify-center"
                        aria-label="Set as primary contact"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteContact(contact.id)}
                      className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 dark:border-[#1E2733] hover:border-red-500/50 hover:text-red-500 flex items-center justify-center"
                      aria-label="Delete contact"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Verified Uganda Emergency & Legal Aid Hotlines */}
      <section className="space-y-4 pt-2">
        <div className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {language === 'lg'
                ? 'Nnamba za Uganda ez’obweereere'
                : 'Uganda Emergency & Legal Aid Directory'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg'
                ? 'Zitereseddwa ku ssimu yo okukola awatali yintaneeti.'
                : 'Pre-loaded offline for immediate one-tap dialing.'}
            </p>
          </div>
          <div className="space-y-3 w-full">
            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="search"
                value={hotlineQuery}
                onChange={(e) => setHotlineQuery(e.target.value)}
                placeholder={
                  language === 'lg'
                    ? 'Noonya (Sauti 116, FIDA, PSU, IGG, Red Cross, 912)...'
                    : 'Search hotlines (Sauti 116, FIDA, PSU, IGG, Red Cross, 912)...'
                }
                className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  ['all', `${language === 'lg' ? 'Byonna' : 'All'} (${UGANDA_HOTLINES.length})`],
                  ['legal-aid', 'Legal Aid'],
                  ['human-rights', 'Human Rights'],
                  ['gbv-child', language === 'lg' ? 'Abaana & GBV' : 'Child & GBV'],
                  ['oversight', language === 'lg' ? 'PSU & IGG' : 'Oversight'],
                  ['emergency', language === 'lg' ? 'Poliisi' : 'Police'],
                  ['rescue', language === 'lg' ? 'Okutaasa' : 'Rescue'],
                  ['health', language === 'lg' ? 'Obulamu' : 'Medical'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setHotlineFilter(id)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    hotlineFilter === id
                      ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-700 dark:bg-[#11161D] dark:text-slate-300 dark:border dark:border-[#1E2733]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredHotlines.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {language === 'lg' ? 'Tewali nnamba ezuuliddwa' : 'No matching hotlines found'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg'
                ? 'Gezaako okukyusa ekigambo ky’onoonya oba londa Byonna.'
                : 'Try clearing your search or selecting All.'}
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredHotlines.map((hotline) => (
            <div
              key={hotline.id}
              className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {hotline.organization[language]}
                  {hotline.tollFree ? (language === 'lg' ? ' · Bweereere' : ' · Toll-free') : ''}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {hotline.name[language]}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {hotline.notes[language]}
                </p>
                {(hotline.address || hotline.email || hotline.website) && (
                  <div className="pt-1 space-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {hotline.address && <p>{hotline.address}</p>}
                    <p className="flex flex-wrap items-center gap-x-2">
                      {hotline.email && (
                        <a href={`mailto:${hotline.email}`} className="hover:text-amber-500 underline">
                          {hotline.email}
                        </a>
                      )}
                      {sanitizeExternalUrl(hotline.website) && (
                        <a
                          href={sanitizeExternalUrl(hotline.website) || undefined}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-amber-500 underline"
                        >
                          {hotline.website?.replace(/^https?:\/\//, '')}
                        </a>
                      )}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#1E2733]">
                <div className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {hotline.phone}
                  {hotline.secondaryPhone && (
                    <a
                      href={`tel:${hotline.secondaryPhone.replace(/[^+0-9*#]/g, '')}`}
                      className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 hover:text-amber-500 mt-0.5"
                    >
                      {language === 'lg' ? 'Ennamba endala' : 'Alt'}: {hotline.secondaryPhone}
                    </a>
                  )}
                  {hotline.ussd && (
                    <span className="block text-xs font-normal text-amber-600 dark:text-amber-400">
                      USSD: {hotline.ussd}
                    </span>
                  )}
                </div>
                <a
                  href={`tel:${hotline.phone.replace(/[^+0-9*#]/g, '')}`}
                  className="min-h-[42px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {language === 'lg' ? 'Kuba kati' : 'Dial now'}
                </a>
              </div>
            </div>
          ))}
        </div>
        )}
      </section>
    </div>
  );
};
