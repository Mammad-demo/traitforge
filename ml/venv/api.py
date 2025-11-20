from fastapi import FastAPI
import joblib
import numpy as np
from web3 import Web3

app = FastAPI()
models = joblib.load('genome_predictor.pkl')

@app.post("/predict")
async def predict_traits(parent1_genes: list, parent2_genes: list):
    # Combine parent features
    features = parent1_genes + parent2_genes
    features = np.array(features).reshape(1, -1)
    
    # Predict each gene
    offspring = []
    for i, model in enumerate(models):
        pred = model.predict(features)[0]
        # Add some randomness
        offspring.append(int(pred + np.random.normal(0, 10)))
    
    # Apply genealogy penalty (simplified)
    # In real app, query Postgres for family tree
    return {"offspring_genome": offspring}

@app.post("/rarity")
async def estimate_rarity(genome: list):
    # Simple rarity: count high values
    high_values = sum(1 for g in genome if g > 200)
    rarity_percentile = (high_values / len(genome)) * 100
    return {"rarity_percentile": rarity_percentile}

# Run with: uvicorn api:app --host 0.0.0.0 --port 8000