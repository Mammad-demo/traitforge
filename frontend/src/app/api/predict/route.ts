import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { parent1, parent2 } = await request.json();
    
    // In production, you'd fetch actual genome data from your contract
    // For this example, we'll simulate it
    const parent1Genes = await fetchGenomeFromContract(parent1);
    const parent2Genes = await fetchGenomeFromContract(parent2);
    
    // Call your FastAPI ML service
    const response = await fetch(`${process.env.NEXT_PUBLIC_ML_API_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ML_API_SECRET_KEY}`,
      },
      body: JSON.stringify({
        parent1_genes: parent1Genes,
        parent2_genes: parent2Genes,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`ML API Error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Also get rarity prediction
    const rarityResponse = await fetch(`${process.env.NEXT_PUBLIC_ML_API_URL}/rarity`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ genome: data.offspring_genome }),
    });
    
    const rarityData = await rarityResponse.json();
    
    return NextResponse.json({
      offspring_genome: data.offspring_genome,
      rarity: rarityData.rarity_percentile,
    });
  } catch (error) {
    console.error('Prediction API Error:', error);
    return NextResponse.json(
      { error: 'Failed to predict offspring traits' },
      { status: 500 }
    );
  }
}

// Helper to fetch genome from blockchain
async function fetchGenomeFromContract(tokenId: string): Promise<number[]> {
  // This would use viem to call your TraitNFT contract
  // Placeholder: generate random genome for demo
  return Array.from({ length: 10 }, () => Math.floor(Math.random() * 256));
}