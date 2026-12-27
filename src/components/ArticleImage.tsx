import React, {useState} from 'react';
import {BookOpen} from 'lucide-react';

interface ArticleImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
  eager?: boolean;
}

export function ArticleImage({
  src,
  alt,
  title,
  className = 'aspect-[4/3] w-full',
  eager = false,
}: ArticleImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || title}
        className={`${className} flex flex-col items-center justify-center bg-slate-100 border border-slate-200 px-6 text-center text-slate-500`}
      >
        <BookOpen className="h-7 w-7 text-slate-400" aria-hidden="true" />
        <span className="mt-2 line-clamp-2 text-xs font-medium text-slate-600">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover bg-slate-100`}
    />
  );
}
