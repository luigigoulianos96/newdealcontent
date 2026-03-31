import { useRef } from 'react';

interface AssetDropzoneProps {
  isUploading: boolean;
  onUpload: (files: File[]) => void;
}

export function AssetDropzone({ isUploading, onUpload }: AssetDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    onUpload(Array.from(files));
  };

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onFilesSelected(event.dataTransfer.files);
      }}
      className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center"
    >
      <p className="text-sm text-slate-700">Drag and drop images/videos here</p>
      <p className="mt-1 text-xs text-slate-500">or click to choose files</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-60"
      >
        {isUploading ? 'Uploading...' : 'Select Files'}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={(event) => onFilesSelected(event.target.files)}
      />
    </div>
  );
}
