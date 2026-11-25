import { FileText, ImageIcon, UploadCloud, X } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';
import { cn } from '~/lib/utils';

const MAX_BYTES = 20 * 1024 * 1024;

function size(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Drag-and-drop document picker. Files accumulate across picks (the parent
 * owns the list and posts it), each can be removed, and oversize files are
 * turned away with an inline message instead of failing on submit.
 */
export function FileDrop({
  name,
  files,
  onChange,
  error,
  label,
  hint,
}: {
  name: string;
  files: File[];
  onChange: (files: File[]) => void;
  error?: string;
  label: string;
  hint?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [rejected, setRejected] = useState<string | null>(null);

  const add = (list: FileList | null) => {
    if (!list?.length) return;
    const incoming = Array.from(list);
    const ok = incoming.filter((f) => f.size <= MAX_BYTES);
    const tooBig = incoming.filter((f) => f.size > MAX_BYTES);
    setRejected(tooBig.length ? `${tooBig.map((f) => f.name).join(', ')} ${tooBig.length > 1 ? 'are' : 'is'} over 20MB.` : null);
    if (ok.length) onChange([...files, ...ok]);
    if (input.current) input.current.value = '';
  };

  const onDrag = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDrag(e.type === 'dragenter' || e.type === 'dragover');
  };

  const message = error ?? rejected;

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${id}-label`} className="text-small font-medium text-ink-800">
        {label}
      </span>
      <label
        htmlFor={id}
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={onDrag}
        onDrop={(e) => {
          onDrag(e);
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          'group/drop relative flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 text-center transition-[border-color,background-color] duration-base ease-out-expo focus-within:shadow-focus',
          drag ? 'border-brand-500 bg-brand-50' : message ? 'border-danger-500 bg-danger-50/40' : 'border-ink-200 bg-ink-25 hover:border-ink-300 hover:bg-ink-50',
        )}
      >
        <input
          ref={input}
          id={id}
          type="file"
          name={name}
          accept="image/*,application/pdf"
          multiple
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-hint`}
          aria-invalid={!!message || undefined}
          onChange={(e) => add(e.target.files)}
          className="sr-only"
        />
        <span
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-700 shadow-e1 transition-transform duration-slow ease-spring',
            drag ? 'scale-110' : 'group-hover/drop:-translate-y-0.5',
          )}
        >
          <UploadCloud className="h-7 w-7" aria-hidden="true" />
        </span>
        <span className="mt-4 text-body font-semibold text-ink-900">
          <span className="text-brand-700 underline-offset-2 group-hover/drop:underline">Choose files</span> or drag them here
        </span>
        <span id={`${id}-hint`} className="mt-1 text-small text-ink-500">
          {hint ?? 'Images or PDF, up to 20MB each'}
        </span>
      </label>

      {message && (
        <p role="alert" key={message} className="animate-rise text-small text-danger-600">
          {message}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-2 space-y-2" aria-label="Selected documents">
          {files.map((f, i) => {
            const isImage = f.type.startsWith('image/');
            const Icon = isImage ? ImageIcon : FileText;
            return (
              <li key={`${f.name}-${i}`} className="flex animate-rise items-center gap-3 rounded-control bg-white p-2 pl-3 ring-1 ring-ink-100">
                <Icon className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-small font-medium text-ink-900">{f.name}</span>
                  <span className="ds-tabular block text-[12px] text-ink-500">{size(f.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  aria-label={`Remove ${f.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
