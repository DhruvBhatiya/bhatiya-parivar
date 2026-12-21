import React from 'react';

export type SectionVariant = 'odd' | 'even' | 'cool' | 'gold';

interface PageSectionProps {
  children: React.ReactNode;
  variant?: SectionVariant;
  index?: number;
  className?: string;
  noBorder?: boolean;
}

const VARIANT_CLASSES: Record<SectionVariant, string> = {
  odd: 'section-band-odd',
  even: 'section-band-even',
  cool: 'section-band-cool',
  gold: 'section-band-gold',
};

export default function PageSection({
  children,
  variant,
  index,
  className = '',
  noBorder = false,
}: PageSectionProps) {
  const resolvedVariant: SectionVariant =
    variant ?? (typeof index === 'number' && index % 2 === 1 ? 'even' : 'odd');

  return (
    <div
      className={`w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 ${VARIANT_CLASSES[resolvedVariant]} ${
        noBorder ? 'border-b-0!' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
