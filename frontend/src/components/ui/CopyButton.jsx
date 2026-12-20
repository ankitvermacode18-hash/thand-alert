import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export async function copyText(value) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  className = '',
  iconOnly = false,
  toastTitle,
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  async function handleCopy() {
    const ok = await copyText(String(value ?? ''));
    if (ok) {
      setCopied(true);
      toast({ title: toastTitle || 'Copied to clipboard', tone: 'success', duration: 2600 });
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast({
        title: 'Could not copy automatically',
        description: 'Please select the text and copy it manually.',
        tone: 'error',
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-navy-800 shadow-sm transition-all hover:border-ice-300 hover:bg-ice-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 active:scale-[0.98] ${className}`}
      aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
    >
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {iconOnly ? null : <span>{copied ? copiedLabel : label}</span>}
    </button>
  );
}
