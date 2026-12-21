'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Download, FileText, Mail, MessageCircle, RefreshCw, Search, Trash2, X } from 'lucide-react';
import { API_BASE_URL, apiFetch, getAuthToken } from '@/lib/api';
import { toast } from '@/components/ui/toast';
import { TableSkeleton } from '@/components/ui/loading-screen';

interface TeacherApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city?: string | null;
  qualification: string;
  institution?: string | null;
  experience: string;
  specializations: string[];
  availability: string;
  about?: string | null;
  cvFileName: string;
  cvSize: number;
  createdAt: string;
}

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Downloads an applicant's CV with the admin's own credentials. */
async function downloadCv(application: TeacherApplication) {
  try {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/admin/teacher-applications/${application.id}/cv`, {
      credentials: 'include',
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!response.ok) throw new Error();
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement('a');
    link.href = url;
    link.download = application.cvFileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    toast.error('Could not download this CV. Please try again.');
  }
}

export default function AdminTeacherApplicationsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TeacherApplication | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selected]);

  const { data: applications = [], isLoading, isError, isRefetching, refetch } = useQuery<TeacherApplication[]>({
    queryKey: ['adminTeacherApplications'],
    queryFn: () => apiFetch('/admin/teacher-applications'),
    refetchInterval: 60000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/admin/teacher-applications/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      toast.success('Application removed.');
      queryClient.invalidateQueries({ queryKey: ['adminTeacherApplications'] });
      setDeleteId(null);
      if (selected?.id === id) setSelected(null);
    },
    onError: (err) => toast.error(err?.message || 'Failed to remove application'),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((a) =>
      [a.fullName, a.email, a.phone, a.country, a.city, a.qualification, a.institution, ...(a.specializations || [])]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q)),
    );
  }, [applications, search]);

  return (
    <>
      <div className="mx-auto w-full max-w-7xl space-y-6 animate-fade-in pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">Teacher applications</h1>
            <span className="rounded-full bg-[#eef6f2] px-3 py-1 text-xs font-bold text-[#095F46] border border-[#d6e0db]">
              {applications.length} {applications.length === 1 ? 'Applicant' : 'Applicants'}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#56635c]">
            Applications from the Teach with us page. Applicants have no account: after the interview, invite selected teachers to sign up.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#d6e0db] bg-white px-4 py-2.5 text-sm font-semibold text-[#095F46] hover:bg-[#eef6f2] sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, country, subject…"
          className="w-full rounded-xl border border-[#d6e0db] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#095F46]"
        />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : isError ? (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          Could not load applications. Check that the backend is running and the latest database migration has been applied.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6e0db] bg-white p-10 text-center text-sm text-[#56635c]">
          {applications.length ? 'No applications match your search.' : 'No teacher applications yet.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#d6e0db] bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[#e6ece9] bg-[#f7faf8] text-xs font-bold text-[#56635c]">
              <tr>
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Qualification</th>
                <th className="px-5 py-3">Subjects</th>
                <th className="px-5 py-3">Applied</th>
                <th className="px-5 py-3 text-right">CV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f0]">
              {filtered.map((a) => (
                <tr key={a.id} onClick={() => setSelected(a)} className="cursor-pointer hover:bg-[#f7faf8]">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-stone-900">{a.fullName}</p>
                    <p className="text-xs text-[#56635c]">{[a.city, a.country].filter(Boolean).join(', ')}</p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-stone-800">{a.qualification}</p>
                    <p className="text-xs text-[#56635c]">{a.experience} experience</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-[#56635c]">{(a.specializations || []).join(', ')}</td>
                  <td className="px-5 py-3 text-xs text-[#56635c]">{formatDate(a.createdAt)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={(e) => { e.stopPropagation(); downloadCv(a); }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#eef6f2] px-3 py-1.5 text-xs font-semibold text-[#095F46] hover:bg-[#dcefe6]"
                      title={`Download ${a.cvFileName}`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      CV
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>

      {selected &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-[1px]"
            onClick={() => setSelected(null)}
          >
            <aside
              role="dialog"
              aria-modal="true"
              aria-label={`Application from ${selected.fullName}`}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-stone-900">{selected.fullName}</h2>
                  <p className="text-sm text-[#56635c]">Applied {formatDate(selected.createdAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#eef6f2] px-3 py-2 text-xs font-semibold text-[#095F46]">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Email
                </a>
                <a href={`https://wa.me/${selected.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-[#eef6f2] px-3 py-2 text-xs font-semibold text-[#095F46]">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
                </a>
                <button type="button" onClick={() => downloadCv(selected)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#095F46] px-3 py-2 text-xs font-semibold text-white">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" /> {selected.cvFileName} ({formatSize(selected.cvSize)})
                </button>
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                {[
                  ['Email', selected.email],
                  ['Phone / WhatsApp', selected.phone],
                  ['Location', [selected.city, selected.country].filter(Boolean).join(', ')],
                  ['Qualification', selected.qualification],
                  ['Studied at', selected.institution || 'Not given'],
                  ['Experience', selected.experience],
                  ['Subjects', (selected.specializations || []).join(', ')],
                  ['Availability', selected.availability],
                  ['About them', selected.about || 'Not given'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-bold text-[#56635c]">{label}</dt>
                    <dd className="mt-0.5 whitespace-pre-line text-stone-900">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 border-t border-[#eef2f0] pt-5">
                {deleteId === selected.id ? (
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-stone-700">Remove this application and its CV for good?</span>
                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(selected.id)}
                      disabled={deleteMutation.isPending}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      Yes, remove
                    </button>
                    <button type="button" onClick={() => setDeleteId(null)} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setDeleteId(selected.id)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove application
                  </button>
                )}
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
