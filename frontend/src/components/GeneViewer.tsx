'use client';

import { GeneTrait } from '@/types';

interface GeneViewerProps {
  genome: number[];
  showRarity?: boolean;
  className?: string;
}

export const GeneViewer = ({ genome, showRarity = false, className = '' }: GeneViewerProps) => {
  if (!genome || genome.length === 0) {
    return <div className="text-gray-400">No genome data</div>;
  }

  const getRarityColor = (value: number) => {
    if (value > 200) return 'text-yellow-400 bg-yellow-400/10';
    if (value > 150) return 'text-purple-400 bg-purple-400/10';
    if (value > 100) return 'text-blue-400 bg-blue-400/10';
    return 'text-gray-400 bg-gray-400/5';
  };

  const checkSynergy = (genome: number[], index: number) => {
    // Example synergy: gene[3] + gene[7] interaction
    if (index === 3 && genome[7] > 200) return true;
    if (index === 7 && genome[3] > 200) return true;
    return false;
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <h3 className="text-sm font-semibold text-white mb-3">Genome Analysis</h3>
      <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
        {genome.map((gene, i) => (
          <div
            key={i}
            className={`p-2 rounded-lg border border-gray-700 ${getRarityColor(gene)}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono">Gene[{i}]</span>
              <span className="text-sm font-bold">{gene}</span>
            </div>
            {checkSynergy(genome, i) && (
              <div className="text-xs text-green-400 mt-1">⭐ Synergy Active!</div>
            )}
            {showRarity && gene > 200 && (
              <div className="text-xs text-yellow-400 mt-1">◆ Legendary Trait</div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 p-2 bg-gray-800 rounded text-xs text-gray-300">
        Genome Length: {genome.length} | Average: {Math.round(genome.reduce((a, b) => a + b, 0) / genome.length)}
      </div>
    </div>
  );
};