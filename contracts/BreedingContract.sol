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