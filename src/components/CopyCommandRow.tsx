"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, DownloadIcon } from "./Icons";
import { useLanguage } from "./LanguageProvider";

interface CopyCommandRowProps {
  label: string;
  formatTag?: string;
  sizeLabel?: string;
  command: string;
  downloadUrl?: string;
  downloadText?: string;
}

export function CopyCommandRow({
  label,
  formatTag,
  sizeLabel,
  command,
  downloadUrl,
  downloadText,
}: CopyCommandRowProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
      } else {
        const el = document.createElement("textarea");
        el.value = command;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-hairline bg-panel p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink">{label}</span>
          {formatTag && (
            <span className="rounded-[4px] border border-hairline bg-elevated px-1.5 py-0.5 font-mono-tech text-[11px] text-ink">
              {formatTag}
            </span>
          )}
          {sizeLabel && (
            <span className="text-xs text-muted">{sizeLabel}</span>
          )}
        </div>
        <code className="block break-all font-mono-tech text-[13px] leading-relaxed text-[#E6E2DE]">
          {command}
        </code>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {downloadUrl && downloadText && (
          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Download ${downloadText} (${label})`}
            title={`Download ${downloadText}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-hairline bg-elevated px-3 text-xs font-medium text-ink transition-colors hover:bg-[#272B35] sm:min-h-[36px]"
          >
            <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{downloadText}</span>
          </a>
        )}
        <button
          type="button"
          onClick={handleCopy}
          aria-label={t.downloadsSection.copyAria(label)}
          className="inline-flex min-h-[44px] min-w-[78px] items-center justify-center gap-1.5 rounded-[6px] border border-hairline bg-studio px-3 text-xs font-medium text-ink transition-colors hover:bg-elevated sm:min-h-[36px]"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-[#F5F3F1]" />
              <span>{t.downloadsSection.copied}</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5 text-muted" />
              <span>{t.downloadsSection.copy}</span>
            </>
          )}
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? t.downloadsSection.copied : ""}
        </span>
      </div>
    </div>
  );
}
