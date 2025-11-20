'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useNFTs } from '@/hooks/useNFTs';
import { NFTGrid } from '@/components/NFTGrid';
import { GeneViewer } from '@/components/GeneViewer';
import { NFT } from '@/types';
import { parseEther, formatEther } from 'viem';
import { useWriteContract, useReadContract } from 'wagmi';
import { BreedingContractABI, TraitNFTABI } from '@/abi';
import { config } from '@/lib/config';

export default function BreedingStudio() {
  const { address } = useAccount();
  const { nfts, isLoading } = useNFTs();
  const [selectedParents, setSelectedParents] = useState<bigint[]>([]);
  const [prediction, setPrediction] = useState<number[] | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const { writeContract: breed, isPending: isBreedPending } = useWriteContract();

  // Get breeding fee
  const { data: breedingFee } = useReadContract({
    address: config.contracts.breeding,
    abi: BreedingContractABI,
    functionName: 'breedingFee',
  });

  const handleSelectParent = (tokenId: bigint) => {
    if (selectedParents.includes(tokenId)) {
      setSelectedParents(selectedParents.filter(id => id !== tokenId));
    } else if (selectedParents.length < 2) {
      setSelectedParents([...selectedParents, tokenId]);
    }
  };

  const handlePredict = async () => {
    if (selectedParents.length !== 2) return;
    
    setIsPredicting(true);
    try {
      // Call our Next.js API to proxy the ML prediction
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parent1: selectedParents[0].toString(),
          parent2: selectedParents[1].toString(),
        }),
      });
      
      const data = await response.json();
      setPrediction(data.offspring_genome);
    } catch (error) {
      console.error('Prediction failed:', error);
      alert('Failed to predict offspring traits');
    }
    setIsPredicting(false);
  };

  const handleBreed = () => {
    if (selectedParents.length !== 2 || !breedingFee) return;
    
    breed({
      address: config.contracts.breeding,
      abi: BreedingContractABI,
      functionName: 'breed',
      args: [selectedParents[0], selectedParents[1]],
      value: breedingFee,
    }, {
      onSuccess: () => {
        alert('Breeding initiated! Check your wallet for the new NFT.');
        setSelectedParents([]);
        setPrediction(null);
      },
      onError: (error) => {
        console.error('Breeding failed:', error);
        alert(error.message);
      }
    });
  };

  if (!address) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Connect Your Wallet</h1>
          <p className="text-gray-400">Please connect to Sepolia testnet to start breeding</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">🧬 Breeding Studio</h1>
        <p className="text-gray-400 mb-8">Select two NFTs to predict and breed a new offspring</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel: NFT Selection */}
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Select Parent NFTs ({selectedParents.length}/2)</h2>
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
              </div>
            ) : (
              <NFTGrid
                nfts={nfts}
                onSelect={handleSelectParent}
                selectedIds={selectedParents}
                maxSelect={2}
              />
            )}
            <div className="mt-4 text-sm text-gray-400">
              {breedingFee && `Breeding Fee: ${parseFloat(formatEther(breedingFee)).toFixed(4)} ETH`}
            </div>
          </div>

          {/* Right Panel: Preview & Action */}
          <div className="space-y-6">
            {/* Prediction Preview */}
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h2 className="text-xl font-semibold mb-4">Offspring Preview</h2>
              {prediction ? (
                <GeneViewer genome={prediction} showRarity={true} />
              ) : (
                <div className="text-gray-400 h-48 flex items-center justify-center">
                  {selectedParents.length === 2 
                    ? 'Click "Preview Offspring" to see prediction'
                    : 'Select two parents to preview'}
                </div>
              )}
              
              <div className="flex gap-4 mt-6">
                <button
                  onClick={handlePredict}
                  disabled={selectedParents.length !== 2 || isPredicting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                >
                  {isPredicting ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Predicting...
                    </span>
                  ) : 'Preview Offspring'}
                </button>
                
                <button
                  onClick={handleBreed}
                  disabled={selectedParents.length !== 2 || isBreedPending}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all"
                >
                  {isBreedPending ? 'Breeding...' : '✨ Breed & Mint'}
                </button>
              </div>
            </div>

            {/* Selection Summary */}
            {selectedParents.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-lg font-semibold mb-3">Selected Parents</h3>
                <div className="space-y-3">
                  {selectedParents.map((id, i) => (
                    <div key={id.toString()} className="p-3 bg-gray-800 rounded">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">Parent #{i + 1}</span>
                        <span className="text-xs bg-indigo-600 px-2 py-1 rounded">#{id.toString()}</span>
                      </div>
                      <GeneViewer genome={nfts.find(n => n.tokenId === id)?.data.genome || []} className="max-h-24" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}