import React from 'react';
import { ConnectionPill } from '../../../components/ui';

export function ConnectionStatus({ status }) {
  return <ConnectionPill status={status} />;
}

