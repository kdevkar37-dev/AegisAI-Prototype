import React from 'react';
import { FileText, Image as ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import { EvidenceFile } from '@/types';
import { generateId } from '@/utils/formatters';

interface FileUploadFieldProps {
  label: string;
  files: EvidenceFile[];
  onChange: (files: EvidenceFile[]) => void;
  accept?: string;
  helperText?: string;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  files,
  onChange,
  accept = 'image/*,video/*,.pdf',
  helperText = 'Supports PNG, JPG, MP4 or PDF previews stored locally for prototype demonstration.',
}) => {
  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const additions: EvidenceFile[] = Array.from(fileList).map((f) => ({
      id: generateId('FILE'),
      name: f.name,
      type: f.type || 'application/octet-stream',
      sizeLabel: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      previewUrl: URL.createObjectURL(f),
      uploadedAt: new Date().toISOString(),
    }));
    onChange([...files, ...additions]);
  };

  const addSampleEvidence = () => {
    const sample: EvidenceFile = {
      id: generateId('FILE'),
      name: `field_capture_${files.length + 1}.jpg`,
      type: 'image/jpeg',
      sizeLabel: '840 KB',
      previewUrl: '',
      uploadedAt: new Date().toISOString(),
    };
    onChange([...files, sample]);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-slate-700">{label}</label>
        <button
          type="button"
          onClick={addSampleEvidence}
          className="text-[11px] font-medium text-blue-600 hover:underline"
        >
          + Attach Simulated Sample Photo
        </button>
      </div>
      <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-colors">
        <UploadCloud className="h-6 w-6 text-slate-400 mb-1.5" />
        <span className="text-xs font-medium text-slate-700">Click to select files or attach sample evidence</span>
        <span className="text-[11px] text-slate-500 mt-0.5 text-center">{helperText}</span>
        <input
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>
      {files.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {files.map((f) => (
            <div
              key={f.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {f.type.startsWith('image/') && f.previewUrl ? (
                  <img src={f.previewUrl} alt={f.name} className="h-9 w-9 rounded object-cover border border-slate-200 shrink-0" />
                ) : (
                  <div className="h-9 w-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    {f.type.startsWith('image/') ? <ImageIcon className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{f.name}</p>
                  <p className="text-[11px] text-slate-500">{f.sizeLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChange(files.filter((x) => x.id !== f.id))}
                className="p-1 text-slate-400 hover:text-rose-600"
                title="Remove file"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
