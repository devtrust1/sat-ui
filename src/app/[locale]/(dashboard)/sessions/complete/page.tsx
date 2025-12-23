import CompleteSessionsList from '@/features/user/session/components/CompleteSessionsList';
import React from 'react';
import { SessionListLayout } from '@/features/user/session/components/SessionListLayout';

export default function CompleteSessionsPage() {
  return (
    <SessionListLayout>
      <CompleteSessionsList />
    </SessionListLayout>
  );
}
