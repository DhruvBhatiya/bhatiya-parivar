import React from 'react';

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#142B4A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function stripUnsafeTags(raw: string): string {
  return raw.replace(/<[^>]*>/g, '');
}

export default function AnnouncementContentRenderer({
  content,
}: {
  content: string;
}) {
  const clean = stripUnsafeTags(content).replace(/\r\n/g, '\n');
  const blocks = clean.split(/\n{2,}/);

  return (
    <div className="space-y-4 text-sm sm:text-[15px] text-[#263238] leading-relaxed">
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={index}
              className="font-heading text-base sm:text-lg font-bold text-[#142B4A] pt-2"
            >
              {renderInlineFormatting(trimmed.slice(4))}
            </h3>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h2
              key={index}
              className="font-heading text-lg sm:text-xl font-bold text-[#142B4A] pt-2"
            >
              {renderInlineFormatting(trimmed.slice(3))}
            </h2>
          );
        }

        const lines = trimmed.split('\n');
        const isBulletList = lines.every(
          (l) => l.trim().startsWith('- ') || l.trim().startsWith('• ')
        );
        if (isBulletList) {
          return (
            <ul key={index} className="list-disc pl-5 space-y-1.5">
              {lines.map((line, i) => (
                <li key={i}>
                  {renderInlineFormatting(line.trim().slice(2))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line">
            {renderInlineFormatting(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
