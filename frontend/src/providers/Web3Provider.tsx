'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { config } from '@/lib/config';
import { getDefaultConfig } from '@rainbow-me/rainbowkit';

const queryClient = new QueryClient();
const wagmiConfig = getDefaultConfig({
  appName: 'TraitForge',
  projectId: config.walletConnectProjectId,
  chains: config.chains as any,
  transports: config.transports as any,
});

export function Web3Provider({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider 
          theme={darkTheme({
            accentColor: '#818cf8',
            borderRadius: 'medium',
          })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}