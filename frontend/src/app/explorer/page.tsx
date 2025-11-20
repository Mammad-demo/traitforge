'use client';

import { useState } from 'react';
import { NFTGrid } from '@/components/NFTGrid';
import { NFT } from '@/types';

export default function TraitExplorer() {
  const [searchParams, setSearchParams] = useState({
    geneIndex: 0,
    minValue: 200,
  });
  const [results, setResults] = useState<NFT[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // This would query a subgraph or your API
  const handleSearch = async () => {
    setIsSearching(true);
    try {
      const response = await fetch(`/api/search?gene=${searchParams.geneIndex}&min=${searchParams.minValue}`);
      const data = await response.json();
      setResults(data.nfts);
    } catch (error) {
      console.error('Search failed:', error);
    }
    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">🔍 Trait Explorer</h1>
        <p className="text-gray-400 mb-8">Search NFTs by specific gene traits</p>

        <div className="bg-gray-900 rounded-xl p-6 mb-8 border border-gray-800">
          <div className="flex gap-4 items-end">
            <div>
              <label className="block text-sm font-medium mb-2">Gene Index</label>
              <input
                type="number"
                min="0"
                max="9"
                value={searchParams.geneIndex}
                onChange={(e) => setSearchParams({ ...searchParams, geneIndex: parseInt(e.target.value) })}
                className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Min Value</label>
              <input
                type="number"
                min="0"
                max="255"
                value={searchParams.minValue}
                onChange={(e) => setSearchParams({ ...searchParams, minValue: parseInt(e.target.value) })}
                className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 px-6 py-2 rounded-lg font-semibold transition-colors"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Results ({results.length})</h2>
          <NFTGrid nfts={results} maxSelect={0} />
        </div>
      </div>
    </div>
  );
}