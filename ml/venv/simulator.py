import numpy as np
import pandas as pd

def generate_genome():
    return np.random.randint(0, 256, size=10)  # 10 genes, 0-255

# Simulate 10,000 breedings with hidden patterns
data = []
for _ in range(10000):
    p1 = generate_genome()
    p2 = generate_genome()
    
    # Hidden epistasis: if gene[3] + gene[7] > 300 -> rare trait
    offspring = (p1 + p2) // 2
    if p1[3] + p1[7] > 300 and p2[3] + p2[7] > 300:
        offspring[5] = np.random.randint(200, 256)  # Diamond skin
    
    data.append({
        'parent1_genes': p1.tolist(),
        'parent2_genes': p2.tolist(),
        'offspring_genes': offspring.tolist()
    })

df = pd.DataFrame(data)
df.to_csv('training_data.csv', index=False)