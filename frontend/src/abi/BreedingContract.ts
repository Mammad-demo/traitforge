export const BreedingContractABI = [
  {
    "inputs": [
      { "internalType": "uint256", "name": "parent1", "type": "uint256" },
      { "internalType": "uint256", "name": "parent2", "type": "uint256" }
    ],
    "name": "breed",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "breedingFee",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
] as const;