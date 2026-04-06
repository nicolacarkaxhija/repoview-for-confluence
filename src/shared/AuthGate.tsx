import React from '@forge/react';
import { SectionMessage, Text, LoadingButton, Stack } from '@forge/react';
import type { ProviderSource } from '../types';

const PROVIDER_LABELS: Record<ProviderSource, string> = {
  github: 'GitHub',
  gitlab: 'GitLab',
  bitbucket: 'Bitbucket',
};

interface AuthGateProps {
  provider: ProviderSource;
  /**
   * Called when the user clicks "Connect {provider}".
   * The parent component is responsible for triggering the Forge External Auth
   * flow — typically by invoking a resolver action that initiates OAuth.
   */
  onConnect: () => void;
  isConnecting?: boolean;
}

/**
 * Shown when a resolver returns `{ status: 'auth_required' }`.
 * Prompts the user to connect their account for the relevant provider.
 */
export function AuthGate({ provider, onConnect, isConnecting = false }: AuthGateProps) {
  const label = PROVIDER_LABELS[provider];

  return (
    <SectionMessage appearance="warning" title={`${label} not connected`}>
      <Stack space="space.100">
        <Text>Connect your {label} account to view this content.</Text>
        <LoadingButton appearance="primary" onClick={onConnect} isLoading={isConnecting}>
          Connect {label}
        </LoadingButton>
      </Stack>
    </SectionMessage>
  );
}
