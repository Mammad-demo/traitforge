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