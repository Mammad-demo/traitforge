import { getContract } from 'viem';
import { config } from './config';
import { TraitNFTABI, BreedingContractABI } from '@/abi';

export const getNFTContract = (client: any) => getContract({
  address: config.contracts.nft,
  abi: TraitNFTABI,
  client,
});

export const getBreedingContract = (client: any) => getContract({
  address: config.contracts.breeding,
  abi: BreedingContractABI,
  client,
});