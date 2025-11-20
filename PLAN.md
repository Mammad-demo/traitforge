Here’s a comprehensive step-by-step guide to building **TraitForge**, broken down into actionable phases from zero to MVP.

---

### **Phase 0: Prerequisites & Setup (1-2 days)**

1. **Install Core Tools**

   - Node.js (v18+), npm/yarn, Python 3.10+
   - Git, VS Code
   - MetaMask browser extension
   - [Hardhat](https://hardhat.org/) or [Foundry](https://book.getfoundry.sh/) for smart contracts
   - [Infura](https://www.infura.io/) or [Alchemy](https://www.alchemy.com/) account (RPC provider)

2. **Initialize Project Structure**

   ```bash
   mkdir traitforge && cd traitforge
   mkdir contracts scripts ml frontend
   git init
   npm init -y
   ```

3. **Get Testnet ETH & LINK**
   - Deploy to Sepolia testnet
   - Get SepoliaETH from [faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
   - Get LINK tokens for Chainlink Functions from [faucet.link](https://faucets.chain.link/)

---

### **Phase 1: Smart Contracts (Week 1)**

#### **Step 1: TraitNFT ERC-721 Contract**

```bash
cd contracts
npm install --save-dev hardhat @openzeppelin/contracts @chainlink/contracts
npx hardhat init
```

- **File: `contracts/TraitNFT.sol`**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TraitNFT is ERC721Enumerable, Ownable {
    struct NFTData {
        uint256[] genome; // 8-12 genes
        uint256 parent1;
        uint256 parent2;
        uint256 generation;
    }

    mapping(uint256 => NFTData) public nftData;
    uint256 public nextTokenId = 1;

    constructor() ERC721("TraitForge", "TRAIT") Ownable(msg.sender) {}

    function mintGenesis(address to, uint256[] memory genome) external onlyOwner {
        _mintNFT(to, genome, 0, 0, 1);
    }

    function _mintNFT(address to, uint256[] memory genome, uint256 p1, uint256 p2, uint256 gen) private {
        uint256 tokenId = nextTokenId++;
        nftData[tokenId] = NFTData(genome, p1, p2, gen);
        _safeMint(to, tokenId);
    }

    // Breeding function only callable by BreedingContract
    function mintOffspring(address to, uint256[] memory genome, uint256 p1, uint256 p2) external {
        require(msg.sender == breedingContract, "Not breeder");
        uint256 gen = nftData[p1].generation + 1;
        _mintNFT(to, genome, p1, p2, gen);
    }

    address public breedingContract;
    function setBreedingContract(address _breeder) external onlyOwner {
        breedingContract = _breeder;
    }
}
```

#### **Step 2: TraitRegistry Contract**

```solidity
// contracts/TraitRegistry.sol
contract TraitRegistry is Ownable {
    mapping(uint256 => mapping(uint256 => string)) public geneToIPFS; // geneIndex => value => IPFS hash
    mapping(uint256 => mapping(uint256 => uint256)) public geneToRarity; // rarity score 0-100

    function setTrait(uint256 geneIndex, uint256 value, string memory ipfsHash, uint256 rarity) external onlyOwner {
        geneToIPFS[geneIndex][value] = ipfsHash;
        geneToRarity[geneIndex][value] = rarity;
    }

    function getVisualHash(uint256[] memory genome) external view returns (string[] memory) {
        string[] memory hashes = new string[](genome.length);
        for (uint i = 0; i < genome.length; i++) {
            hashes[i] = geneToIPFS[i][genome[i] % 100]; // Simple modulo for demo
        }
        return hashes;
    }
}
```

#### **Step 3: AIOracle with Chainlink Functions**

- Create [Chainlink Functions subscription](https://docs.chain.link/chainlink-functions)
- **File: `contracts/AIOracle.sol`**

```solidity
import "@chainlink/contracts/src/v0.8/functions/v1_0_0/FunctionsClient.sol";
import "@chainlink/contracts/src/v0.8/functions/v1_0_0/interfaces/IFunctionsRouter.sol";

contract AIOracle is FunctionsClient, Ownable {
    bytes32 public s_lastRequestId;
    uint32 gasLimit = 300_000;
    bytes32 donID; // Set for Sepolia

    mapping(bytes32 => uint256) public requestToParents; // Store parent IDs during request

    constructor(address router) FunctionsClient(router) Ownable(msg.sender) {}

    function requestTraits(uint256 parent1, uint256 parent2, string memory source, uint64 subscriptionId) external returns (bytes32) {
        string[] memory args = new string[](2);
        args[0] = Strings.toString(parent1);
        args[1] = Strings.toString(parent2);

        FunctionsRequest.Request memory req;
        req.initializeRequest(FunctionsRequest.Location.Inline, FunctionsRequest.CodeLanguage.JavaScript, source);
        req.addArgs(args);

        bytes32 requestId = _sendRequest(req.encodeCBOR(), subscriptionId, gasLimit, donID);
        requestToParents[requestId] = uint256(keccak256(abi.encodePacked(parent1, parent2)));
        return requestId;
    }

    function fulfillRequest(bytes32 requestId, bytes memory response) internal override {
        s_lastRequestId = requestId;
        // response contains offspring genome hash
        // BreedingContract will listen for this event
    }
}
```

#### **Step 4: BreedingContract**

```solidity
// contracts/BreedingContract.sol
contract BreedingContract {
    TraitNFT public nft;
    AIOracle public oracle;
    uint256 public breedingFee = 0.01 ether;

    event BreedingRequested(address indexed user, uint256 indexed p1, uint256 indexed p2, bytes32 requestId);

    function breed(uint256 parent1, uint256 parent2) external payable {
        require(msg.value >= breedingFee, "Insufficient fee");
        require(nft.ownerOf(parent1) == msg.sender && nft.ownerOf(parent2) == msg.sender, "Not owner");

        // TODO: Add genealogy check, cooldown period

        bytes32 requestId = oracle.requestTraits(parent1, parent2, jsSource, subscriptionId);
        emit BreedingRequested(msg.sender, parent1, parent2, requestId);
    }

    // Called by AIOracle callback
    function mintOffspring(address user, uint256[] memory genome, uint256 p1, uint256 p2) external {
        require(msg.sender == address(oracle), "Only oracle");
        nft.mintOffspring(user, genome, p1, p2);
    }
}
```

#### **Step 5: Deploy & Verify**

```bash
# hardhat.config.js
module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: { url: process.env.ALCHEMY_URL, accounts: [process.env.PRIVATE_KEY] }
  }
};

npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
# Verify on Etherscan
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

---

### **Phase 2: Python ML Layer (Week 2)**

#### **Step 6: Setup Python Environment**

```bash
cd ml
python -m venv venv
source venv/bin/activate
pip install scikit-learn pandas numpy fastapi uvicorn web3 sqlalchemy
```

#### **Step 7: Generate Synthetic Training Data (`simulator.py`)**

```python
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
```

#### **Step 8: Train PatternMiner Model (`trainer.py`)**

```python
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
```

#### **Step 9: FastAPI OffspringPredictor (`api.py`)**

```python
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
```

#### **Step 10: Genealogy Database**

```bash
# Setup PostgreSQL
createdb traitforge_genealogy

# schema.sql
CREATE TABLE breeding_history (
    token_id INTEGER PRIMARY KEY,
    parent1 INTEGER,
    parent2 INTEGER,
    generation INTEGER,
    owner_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index for fast ancestry queries
CREATE INDEX idx_parents ON breeding_history(parent1, parent2);
```

---

### **Phase 3: TypeScript/Next.js Frontend (Week 3)**

#### **Step 11: Setup Next.js & Web3**

```bash
cd frontend
npx create-next-app@latest . --typescript --tailwind
npm install @rainbow-me/rainbowkit wagmi viem @tanstack/react-query axios
```

#### **Step 12: Wallet Connection (`pages/_app.tsx`)**

```typescript
import "@rainbow-me/rainbowkit/styles.css";
import { getDefaultConfig, RainbowKitProvider } from "@rainbow-me/rainbowkit";
import { WagmiProvider } from "wagmi";
import { sepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const config = getDefaultConfig({
  appName: "TraitForge",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID,
  chains: [sepolia],
});

const queryClient = new QueryClient();

function MyApp({ Component, pageProps }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <Component {...pageProps} />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
export default MyApp;
```

#### **Step 13: Breeding Studio (`components/BreedingStudio.tsx`)**

```typescript
import { useAccount, useWriteContract, useReadContract } from "wagmi";
import { TraitNFTABI, BreedingContractABI } from "../abis";
import { useState } from "react";

export default function BreedingStudio() {
  const { address } = useAccount();
  const [selectedParents, setSelectedParents] = useState<number[]>([]);

  // Get user's NFTs
  const { data: nfts } = useReadContract({
    address: process.env.NEXT_PUBLIC_NFT_ADDRESS,
    abi: TraitNFTABI,
    functionName: "tokensOfOwner",
    args: [address],
  });

  // AI prediction preview
  const predictTraits = async () => {
    const response = await axios.post("/api/predict", {
      parent1: selectedParents[0],
      parent2: selectedParents[1],
    });
    setPreview(response.data.offspring_genome);
  };

  const { writeContract: breed } = useWriteContract();

  return (
    <div className="grid grid-cols-2 gap-4">
      {/* NFT selection grid */}
      <div className="border-2 border-dashed p-4">
        <h3>Select 2 Parent NFTs</h3>
        {nfts?.map((id) => (
          <div key={id} onClick={() => selectParent(id)}>
            NFT #{id.toString()}
          </div>
        ))}
      </div>

      {/* Prediction preview */}
      <div>
        <button onClick={predictTraits} disabled={selectedParents.length !== 2}>
          Preview Offspring
        </button>
        <GeneViewer genome={preview} />
      </div>

      <button
        onClick={() =>
          breed({
            address: process.env.NEXT_PUBLIC_BREEDING_ADDRESS,
            abi: BreedingContractABI,
            functionName: "breed",
            args: selectedParents,
            value: parseEther("0.01"),
          })
        }
      >
        Breed & Mint
      </button>
    </div>
  );
}
```

#### **Step 14: Gene Viewer Component**

```typescript
export const GeneViewer = ({ genome }: { genome: number[] }) => {
  if (!genome) return null;

  return (
    <div className="bg-gray-900 p-4 rounded">
      {genome.map((gene, i) => (
        <div key={i} className="flex justify-between">
          <span>Gene[{i}]</span>
          <span className={gene > 200 ? "text-yellow-400" : ""}>{gene}</span>
          {i === 3 && genome[7] > 200 && (
            <span className="text-xs text-green-400">Synergy active!</span>
          )}
        </div>
      ))}
    </div>
  );
};
```

---

### **Phase 4: Integration & Testing (Week 4)**

#### **Step 15: Oracle Integration**

1. **Deploy your FastAPI to a public endpoint** (e.g., Railway.app, Render.com)
2. **Create Chainlink Functions source:**

```javascript
// JavaScript source for Chainlink Functions
const { ethers } = await import("npm:ethers@6");

const parent1 = args[0];
const parent2 = args[1];

// Call your ML API
const response = await fetch(`https://your-api.com/predict`, {
  method: "POST",
  body: JSON.stringify({ parent1_genes: getGenome(parent1) }),
});

const data = await response.json();
return ethers.keccak256(
  ethers.toUtf8Bytes(JSON.stringify(data.offspring_genome))
);
```

3. **Deploy source to Chainlink Functions** via CLI or dashboard
4. **Update AIOracle contract** with correct donID and subscription

#### **Step 16: Full-Stack Testing**

```bash
# Terminal 1: Start local node
npx hardhat node

# Terminal 2: Deploy to local
npx hardhat run scripts/deploy.js --network localhost

# Terminal 3: Start Python API
python api.py

# Terminal 4: Start frontend
npm run dev
```

**Test scenarios:**

- Mint 2 genesis NFTs
- Breed them → check offspring genome
- Verify metadata updates on OpenSea testnet

---

### **Phase 5: MVP Launch (Week 5)**

#### **Step 17: Deploy to Sepolia Testnet**

- Deploy all contracts with verified source code
- Upload 1000 genesis NFT metadata to IPFS (use [Pinata](https://pinata.cloud))
- Set trait mappings in TraitRegistry
- Fund Chainlink Functions subscription

#### **Step 18: Build Launch UI**

```typescript
// Claim page for genesis NFTs
const mintGenesis = async () => {
  const { writeContract } = useWriteContract();
  // First 1000 free mints
  writeContract({
    address: NFT_ADDRESS,
    abi: TraitNFTABI,
    functionName: "mintGenesis",
    args: [userAddress, randomGenome()],
  });
};
```

#### **Step 19: Community Tools**

- Create **Trait Explorer** page where users can search by gene patterns:

```typescript
const searchByGene = async (geneIndex: number, minValue: number) => {
  // Query The Graph subgraph for tokens with gene[index] > value
};
```

- Launch Discord/Telegram for pattern sharing

#### **Step 20: Monitor & Iterate**

- Track breeding events: `console.log` or [Dune Analytics](https://dune.com/)
- Collect user feedback on rarity balance
- Retrain ML model weekly with new data

---

### **Quick Start Checklist**

- [ ] **Day 1-2**: Setup dev environment, initialize repos
- [ ] **Day 3-5**: Write & test TraitNFT + BreedingContract
- [ ] **Day 6-7**: Deploy to Sepolia, mint test NFTs
- [ ] **Day 8-10**: Build Python simulator & train initial model
- [ ] **Day 11-12**: Deploy FastAPI, test `/predict` endpoint
- [ ] **Day 13-15**: Build Next.js UI with wallet connect
- [ ] **Day 16-18**: Integrate Chainlink Functions end-to-end
- [ ] **Day 19-21**: Test full flow, bug fixes, deploy MVP
- [ ] **Day 22-25**: Launch 1000 genesis NFTs, monitor community

---

### **Key Tips for Success**

1. **Start simpler**: MVP random traits, then add ML model
2. **Gas optimization**: Use `uint8` for genes if possible, batch minting
3. **Security**: Add reentrancy guard, validate genomes in oracle callback
4. **Cost**: Chainlink Functions ~0.2 LINK per call (~$3). Consider batching predictions
5. **Metadata**: Use [On-chain SVG generation](https://github.com/w1nt3r-eth/hot-chain-svg) to save IPFS costs

This guide gives you a production-ready path. Focus on getting the core breeding loop working first—everything else is polish.
