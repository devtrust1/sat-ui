import IncompleteSessionsList from '@/features/user/session/components/IncompleteSessionsList';
import React from 'react';
import { SessionListLayout } from '@/features/user/session/components/SessionListLayout';

export default function IncompleteSessionsPage() {
  return (
    <SessionListLayout>
      <IncompleteSessionsList />
    </SessionListLayout>
  );
}
