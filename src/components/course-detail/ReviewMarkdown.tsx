'use client';

import ReactMarkdown, { defaultUrlTransform, type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ReviewMarkdownProps {
  content: string;
  compact?: boolean;
}

const SAFE_LOCAL_COURSE_IMAGE_RE = /^\/?images\/course\/[a-zA-Z0-9._-]+\.(?:png|jpe?g|webp|svg)$/i;

function resolveLocalCourseImage(url: string): string | null {
  const trimmed = url.trim();
  if (!SAFE_LOCAL_COURSE_IMAGE_RE.test(trimmed) || trimmed.includes('..')) {
    return null;
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function safeMarkdownUrl(url: string): string {
  const trimmed = url.trim();
  const localImage = resolveLocalCourseImage(trimmed);
  if (localImage) {
    return localImage;
  }
  if (/^(https?:|mailto:)/i.test(trimmed)) {
    return defaultUrlTransform(trimmed);
  }
  return '';
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h3 className="mt-4 mb-1.5 border-l-[3px] border-[#003F88] pl-2.5 text-[14.5px] font-bold text-[#16202C] first:mt-0">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="mt-4 mb-1.5 border-l-[3px] border-[#003F88] pl-2.5 text-[14px] font-bold text-[#16202C] first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="mt-3.5 mb-1 border-l-[2.5px] border-[#0B5CAD] pl-2 text-[13.5px] font-semibold text-[#16202C] first:mt-0">
      {children}
    </h4>
  ),
  h4: ({ children }) => (
    <h5 className="mt-3 mb-1 text-[13px] font-semibold text-[#16202C] first:mt-0">
      {children}
    </h5>
  ),
  p: ({ children }) => (
    <p className="my-2 break-words text-[13.5px] leading-[1.7] text-[#283240] first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5 text-[13.5px] leading-[1.65] text-[#283240]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-5 text-[13.5px] leading-[1.65] text-[#283240]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="break-words">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-2.5 rounded-r-lg border-l-[3px] border-[#D5DCE4] bg-[#F7F9FB] px-3 py-2 text-[13px] text-[#424D5C]">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => {
    const safeHref = href ? safeMarkdownUrl(href) : '';
    if (!safeHref) {
      return <span className="text-[#424D5C] underline decoration-dotted">{children}</span>;
    }
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all font-medium text-[#0B5CAD] underline decoration-[#0B5CAD]/40 underline-offset-2 hover:text-[#003F88] hover:decoration-[#003F88]"
      >
        {children}
      </a>
    );
  },
  code: ({ className, children }) => {
    const isBlock = Boolean(className && className.includes('language-'));
    if (isBlock) {
      return (
        <code className="block overflow-x-auto rounded-lg bg-[#16202C] p-3 font-mono text-[12px] leading-relaxed text-[#F7F9FB]">
          {children}
        </code>
      );
    }
    return (
      <code className="rounded bg-[#F2F5F9] px-1.5 py-0.5 font-mono text-[12px] text-[#003F88]">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <pre className="my-2.5 overflow-x-auto">{children}</pre>,
  table: ({ children }) => (
    <div className="my-2.5 overflow-x-auto rounded-lg border border-[#E8ECF1]">
      <table className="min-w-full border-collapse text-left text-[12.5px]">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#F7F9FB] text-[#424D5C]">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-[#E8ECF1] px-3 py-2 font-semibold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[#F0F2F5] px-3 py-2 text-[#283240]">{children}</td>
  ),
  hr: () => <hr className="my-3 border-[#F0F2F5]" />,
  strong: ({ children }) => <strong className="font-semibold text-[#16202C]">{children}</strong>,
  img: ({ src, alt }) => {
    const localSrc = typeof src === 'string' ? resolveLocalCourseImage(src) : null;
    if (!localSrc) {
      return alt ? (
        <span className="text-[12.5px] text-[#647080]">［配图：{alt}］</span>
      ) : null;
    }
    return (
      <span className="my-3 block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={localSrc}
          alt={alt ?? '课程评价配图'}
          loading="lazy"
          className="max-h-[480px] max-w-full rounded-lg border border-[#E8ECF1] bg-white object-contain"
        />
        {alt && (
          <span className="mt-1.5 block text-[11.5px] text-[#647080]">{alt}</span>
        )}
      </span>
    );
  },
};

export function ReviewMarkdown({ content, compact = false }: ReviewMarkdownProps) {
  return (
    <div className={compact ? 'text-[12.5px] leading-relaxed' : 'text-[13.5px] leading-relaxed'}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={safeMarkdownUrl}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
