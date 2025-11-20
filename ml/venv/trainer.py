from sklearn.ensemble import RandomForestRegressor
import joblib

# Load data
df = pd.read_csv('training_data.csv')
X = []
y = []
for _, row in df.iterrows():
    # Flatten parent genomes
    features = row['parent1_genes'] + row['parent2_genes']  # 20 features
    X.append(features)
    y.append(row['offspring_genes'])

X = np.array(X)
y = np.array(y)

# Train model for each gene
models = []
for i in range(10):
    rf = RandomForestRegressor(n_estimators=100, random_state=42)
    rf.fit(X, y[:, i])
    models.append(rf)

joblib.dump(models, 'genome_predictor.pkl')