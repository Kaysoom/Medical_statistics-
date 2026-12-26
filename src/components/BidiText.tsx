import React from 'react';

/**
 * Renders mixed Arabic/English medical statistics prose so Latin terms,
 * equations, and formulas keep proper LTR ordering inside an RTL document.
 */
export const BidiText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const tokenRegex = /([A-Za-z][A-Za-z0-9\-/+×÷=.,%<>→\s]*[A-Za-z0-9%](?:\([A-Za-z0-9\-/+×÷=.,%<>→\s]*\))?|\b(?:OR|RR|RCT|IMRAD|SMARTER|SNOSE|AIDS|ID|p-value|95%)\b)/g;
  const parts = text.split(tokenRegex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (/^[A-Za-z]/.test(part.trim()) && /[A-Za-z]/.test(part)) {
          return (
            <bdi
              key={idx}
              dir="ltr"
              className="inline unicode-bidi-[isolate] font-medium"
            >
              {part}
            </bdi>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
