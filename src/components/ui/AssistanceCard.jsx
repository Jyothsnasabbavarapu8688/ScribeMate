import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function AssistanceCard({
  title,
  description,
  image,
  imageAlt,
  icon: Icon,
  actionLabel = 'Book Assistance',
  onSelect,
  selected = false,
}) {
  return (
    <article
      className={`rounded-3xl bg-white border transition overflow-hidden flex flex-col justify-between ${
        selected
          ? 'border-primary ring-2 ring-primary-light shadow-card'
          : 'border-surface-border shadow-soft hover:shadow-card'
      }`}
    >
      <div>
        {image && (
          <div className="aspect-[16/9] w-full bg-surface-cream overflow-hidden relative">
            <img
              src={image}
              alt={imageAlt || title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            {Icon && (
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 w-11 h-11 rounded-2xl bg-white/95 text-primary shadow-sm flex items-center justify-center border border-slate-200"
              >
                <Icon className="w-5 h-5" />
              </span>
            )}
          </div>
        )}
        <div className="p-5 sm:p-6 space-y-2">
          {!image && Icon && (
            <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mb-2">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </div>
          )}
          <h3 className="text-lg font-extrabold text-ink-main">{title}</h3>
          <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 sm:pb-6">
        <button
          type="button"
          onClick={onSelect}
          className={`w-full min-h-[48px] px-4 py-3 rounded-2xl font-bold text-sm inline-flex items-center justify-between transition ${
            selected
              ? 'bg-primary text-white'
              : 'bg-primary-50 text-primary hover:bg-primary hover:text-white'
          }`}
        >
          <span>{selected ? 'Selected' : actionLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
