import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Card } from '../../../components/ui';

const GUIDELINES = [
  'Keep the conversation respectful.',
  'No abusive or hateful content.',
  'Stay relevant to cricket.',
  'Avoid spam and repeated messages.',
];

export function ChatGuidelines() {
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
        <h3 className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Chat Guidelines
        </h3>
      </div>

      <ul className="space-y-2">
        {GUIDELINES.map((rule) => (
          <li key={rule} className="flex items-start gap-2 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            <CheckCircle2
              className="w-3.5 h-3.5 shrink-0 mt-0.5"
              style={{ color: 'var(--color-success)' }}
              aria-hidden="true"
            />
            <span>{rule}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

