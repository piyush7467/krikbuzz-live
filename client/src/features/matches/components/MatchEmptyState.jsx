import React from 'react';
import { Activity } from 'lucide-react';
import { Card, EmptyState } from '../../../components/ui';

export function MatchEmptyState({
  title = 'No live matches right now.',
  description = 'Explore upcoming fixtures or revisit recent results.',
  action = null,
}) {
  return (
    <Card>
      <EmptyState icon={Activity} title={title} description={description} action={action} />
    </Card>
  );
}

