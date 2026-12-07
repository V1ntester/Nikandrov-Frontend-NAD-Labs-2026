import { useEffect, useRef, useState, type ChangeEvent } from 'react';

type SmrMediaUploadProps = {
  kind: 'image' | 'video';
  disabled: boolean;
};

export default function SmrMediaUpload({ kind, disabled }: SmrMediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const isImage = kind === 'image';
  const label = isImage ? 'Изображение' : 'Видео';

  useEffect(() => {
    if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setPreviewFailed(false);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  return (
    <div className="smr-media-upload">
      <div className="smr-media-preview" aria-live="polite">
        {previewFailed ? (
          <span>Не удалось открыть {label.toLowerCase()}</span>
        ) : !previewUrl ? (
          <span>{label} не загружено</span>
        ) : isImage ? (
          <img src={previewUrl} alt="Предпросмотр изображения" onError={() => setPreviewFailed(true)} />
        ) : (
          <video
            src={previewUrl}
            aria-label="Предпросмотр видео"
            controls
            playsInline
            preload="metadata"
            onError={() => setPreviewFailed(true)}
          />
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        name={kind}
        accept={`${kind}/*`}
        aria-label={label}
        onChange={handleChange}
        disabled={disabled}
        hidden
      />
      <button
        type="button"
        className="action-btn"
        aria-label={`Загрузить ${label.toLowerCase()}`}
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
      >
        Загрузить
      </button>
    </div>
  );
}
