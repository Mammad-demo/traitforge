"use client";

import React from "react";
import { NFT } from "@/types";
import { useState } from "react";
import { GeneViewer } from './GeneViewer';

interface NFTGridProps {
  nfts: NFT[];
  onSelect?: (tokenId: bigint) => void;
  selectedIds?: bigint[];
  maxSelect?: number;
}

export const NFTGrid = ({
  nfts,
  onSelect,
  selectedIds = [],
  maxSelect = 2,
}: NFTGridProps) => {
  const [hoveredId, setHoveredId] = useState<bigint | null>(null);

  if (!nfts || nfts.length === 0) {
    return <div className="text-gray-400">No NFTs found in your wallet</div>;
  }

  return (
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {nfts.map((nft) => {
        const isSelected = selectedIds.includes(nft.tokenId);
        const isDisabled = !isSelected && selectedIds.length >= maxSelect;

        return (
          <div
            key={nft.tokenId.toString()}
            onClick={() => !isDisabled && onSelect?.(nft.tokenId)}
            onMouseEnter={() => setHoveredId(nft.tokenId)}
            onMouseLeave={() => setHoveredId(null)}
            className={`
              relative cursor-pointer rounded-lg border-2 transition-all duration-200
              ${
                isSelected
                  ? "border-indigo-500 shadow-lg shadow-indigo-500/30"
                  : "border-gray-600"
              }
              ${
                isDisabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:border-indigo-400 hover:scale-105"
              }
              ${hoveredId === nft.tokenId ? "z-10" : ""}
            `}
          >
            <div className="aspect-square bg-gradient-to-br from-purple-900 to-blue-900 rounded-t-lg flex items-center justify-center">
              <span className="text-2xl font-bold text-white/30">
                #{nft.tokenId.toString()}
              </span>
            </div>
            <div className="p-2 bg-gray-900 rounded-b-lg">
              <div className="text-xs text-gray-400">
                Gen {nft.data.generation.toString()}
              </div>
              {isSelected && (
                <div className="absolute -top-2 -right-2 bg-indigo-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                  {selectedIds.indexOf(nft.tokenId) + 1}
                </div>
              )}
            </div>

            {/* Hover tooltip with gene preview */}
            {hoveredId === nft.tokenId && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20">
                <div className="bg-gray-900 border border-gray-700 rounded p-3 w-64">
                  <GeneViewer genome={nft.data.genome} className="max-h-32" />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
