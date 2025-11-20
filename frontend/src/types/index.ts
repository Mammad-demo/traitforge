export interface NFTData {
  genome: number[];
  parent1: number;
  parent2: number;
  generation: number;
}

export interface NFT {
  tokenId: bigint;
  data: NFTData;
  owner: `0x${string}`;
  imageUrl?: string;
}

export interface Prediction {
  offspring_genome: number[];
  rarity_percentile: number;
}

export interface GeneTrait {
  index: number;
  value: number;
  rarity: number;
  isSynergy?: boolean;
}