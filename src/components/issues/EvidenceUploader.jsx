import { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Video, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadService } from '@services/index';
import {
  ACCEPTED_IMAGE_TYPES, ACCEPTED_VIDEO_TYPES,
  MAX_IMAGE_SIZE_MB, MAX_VIDEO_SIZE_MB, MAX_EVIDENCE_FILES,
} from '@constants';

/**
 * EvidenceUploader — drag-drop zone, uploads directly to Cloudinary
 * via backend, tracks per-file progress, calls onChange with final array.
 */
export default function EvidenceUploader({ value = [], onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList);
    if (value.length + files.length > MAX_EVIDENCE_FILES) {
      toast.error(`Maximum ${MAX_EVIDENCE_FILES} files allowed.`);
      return;
    }

    setUploading(true);
    for (const file of files) {
      const isImage = ACCEPTED_IMAGE_TYPES.includes(file.type);
      const isVideo = ACCEPTED_VIDEO_TYPES.includes(file.type);

      if (!isImage && !isVideo) {
        toast.error(`${file.name}: unsupported file type.`);
        continue;
      }
      const maxMB = isImage ? MAX_IMAGE_SIZE_MB : MAX_VIDEO_SIZE_MB;
      if (file.size > maxMB * 1024 * 1024) {
        toast.error(`${file.name}: exceeds ${maxMB}MB limit.`);
        continue;
      }

      try {
        const formData = new FormData();
        formData.append(isImage ? 'image' : 'video', file);
        const res = isImage
          ? await uploadService.uploadImage(formData)
          : await uploadService.uploadVideo(formData);

        onChange([...value, {
          url      : res.data.url,
          public_id: res.data.public_id,
          type     : isImage ? 'image' : 'video',
          filename : file.name,
        }]);
      } catch {
        toast.error(`Failed to upload ${file.name}.`);
      }
    }
    setUploading(false);
  };

  const handleRemove = async (index) => {
    const file = value[index];
    onChange(value.filter((_, i) => i !== index));
    if (file?.public_id) {
      uploadService.deleteFile(file.public_id).catch(() => {});
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          dragOver ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-400 hover:bg-gray-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
          className="hidden"
          onChange={(e) => e.target.files?.length && handleFiles(e.target.files)}
        />
        {uploading ? (
          <Loader2 size={28} className="mx-auto text-brand-500 animate-spin mb-2" />
        ) : (
          <Upload size={28} className="mx-auto text-gray-400 mb-2" />
        )}
        <p className="text-sm font-medium text-gray-600">
          {uploading ? 'Uploading…' : 'Drag photos/videos here, or click to browse'}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          JPG, PNG, WebP (max {MAX_IMAGE_SIZE_MB}MB) · MP4, MOV (max {MAX_VIDEO_SIZE_MB}MB) · Up to {MAX_EVIDENCE_FILES} files
        </p>
      </div>

      {value.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
          {value.map((f, i) => (
            <div key={f.public_id || i} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-square bg-gray-50">
              {f.type === 'image' ? (
                <img src={f.url} alt={f.filename} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Video size={24} />
                  <span className="text-[10px] mt-1 px-1 truncate w-full text-center">{f.filename}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleRemove(i)}
                className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
