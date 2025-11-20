import { useReadContract, useAccount } from 'wagmi';
import { TraitNFTABI } from '@/abi';
import { config } from '@/lib/config';
import { useState, useEffect } from 'react';
import { NFT } from '@/types';

export function useNFTs() {
  const { address } = useAccount();
  const [nfts, setNfts] = useState<NFT[]>([]); // Use NFT[] type
  const [isLoading, setIsLoading] = useState(true);

  const { data: tokenIds, isLoading: isLoadingTokenIds } = useReadContract({
    address: config.contracts.nft,
    abi: TraitNFTABI,
    functionName: 'tokensOfOwner',
    args: [address!],
    query: {
      enabled: !!address, 
    },
  });

  useEffect(() => {
    async function fetchNFTData() {
      if (!tokenIds || !address) return;
      
      setIsLoading(true);
      const nftData: NFT[] = await Promise.all(
        tokenIds.map(async (tokenId) => {
          const data = await fetchNFTDataFromContract(tokenId);
          return {
            tokenId,
            data,
            owner: address, // Add the missing owner property
          };
        })
      );
      setNfts(nftData);
      setIsLoading(false);
    }

    fetchNFTData();
  }, [tokenIds, address]);

  return { nfts, isLoading: isLoading || isLoadingTokenIds };
}

async function fetchNFTDataFromContract(tokenId: bigint) {
  // Placeholder: Replace with actual contract call
  return {
    genome: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    parent1: 0,
    parent2: 0,
    generation: 1,
  };
}