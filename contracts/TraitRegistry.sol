// contracts/TraitRegistry.sol
import "@openzeppelin/contracts/access/Ownable.sol";

contract TraitRegistry is Ownable {
    constructor(address initialOwner) Ownable(initialOwner) {}  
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