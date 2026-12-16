import { useEffect, useState } from 'react';
import { FileText, Paperclip, Download, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

interface Attachment {
  id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  created_at: string;
}

const MAX_BYTES = 10 * 1024 * 1024;

function formatSize(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function DocumentsPanel({ patientCode }: { patientCode: string }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const isDoctor = profile?.role === 'doctor';
  const [items, setItems] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase
      .from('review_attachments')
      .select('id, file_name, file_path, file_size, created_at')
      .eq('patient_code', patientCode)
      .order('created_at', { ascending: false });
    if (data) setItems(data as Attachment[]);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientCode]);

  const upload = async (file: File) => {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError(t.portal.fileTooLarge);
      return;
    }
    setUploading(true);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${patientCode}/${Date.now()}-${safeName}`;
    const { error: upErr } = await supabase.storage.from('lab-documents').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (upErr) {
      setUploading(false);
      setError(t.portal.uploadFailed);
      return;
    }
    const { error: dbErr } = await supabase.from('review_attachments').insert({
      patient_code: patientCode,
      doctor_id: profile?.id ?? null,
      file_name: file.name,
      file_path: path,
      file_size: file.size,
    });
    setUploading(false);
    if (dbErr) {
      setError(t.portal.uploadFailed);
      return;
    }
    load();
  };

  const download = async (a: Attachment) => {
    const { data } = await supabase.storage.from('lab-documents').createSignedUrl(a.file_path, 300);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener');
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
          <FileText className="h-4 w-4 text-teal-600" />
          {t.portal.documents}
        </h3>
        {isDoctor && (
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Paperclip className="h-3.5 w-3.5" />}
            {uploading ? t.portal.uploading : t.portal.attachFile}
            <input
              type="file"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
      <div className="mt-4 space-y-2">
        {items.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-400">
            {t.portal.noDocuments}
          </p>
        ) : (
          items.map((a) => (
            <div key={a.id} className="flex items-center gap-3 rounded-xl border border-slate-100 px-4 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50">
                <FileText className="h-4 w-4 text-navy-500" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-navy-900">{a.file_name}</p>
                <p className="text-[11px] text-slate-400">
                  {new Date(a.created_at).toLocaleDateString()}
                  {a.file_size ? ` · ${formatSize(a.file_size)}` : ''}
                </p>
              </div>
              <button
                onClick={() => download(a)}
                title={t.portal.download}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-teal-50 hover:text-teal-700"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
