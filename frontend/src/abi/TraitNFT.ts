export const TraitNFTABI = [
  // Add your full ABI here - for brevity, showing key functions
  {
    "inputs": [{ "internalType": "address", "name": "to", "type": "address" }],
    "name": "tokensOfOwner",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "nftData",
    "outputs": [
      { "internalType": "uint256[]", "name": "genome", "type": "uint256[]" },
      { "internalType": "uint256", "name": "parent1", "type": "uint256" },
      { "internalType": "uint256", "name": "parent2", "type": "uint256" },
      { "internalType": "uint256", "name": "generation", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;