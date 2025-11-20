import { sepolia } from 'wagmi/chains';
import { http } from 'wagmi';

export const config = {
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(process.env.NEXT_PUBLIC_ALCHEMY_URL),
  },
  walletConnectProjectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID!,
  contracts: {
    nft: process.env.NEXT_PUBLIC_NFT_ADDRESS! as `0x${string}`,
    breeding: process.env.NEXT_PUBLIC_BREEDING_ADDRESS! as `0x${string}`,
  },
} as const;