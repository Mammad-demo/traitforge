import axios from 'axios';

const IPFS_GATEWAY = 'https://ipfs.io/ipfs/';
const PINATA_GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

export const getIPFSUrl = (hash: string) => {
  if (hash.startsWith('ipfs://')) {
    return hash.replace('ipfs://', IPFS_GATEWAY);
  }
  if (hash.startsWith('Qm')) {
    return `${IPFS_GATEWAY}${hash}`;
  }
  return hash;
};

export const fetchNFTMetadata = async (tokenURI: string) => {
  try {
    const url = getIPFSUrl(tokenURI);
    const response = await axios.get(url, { timeout: 10000 });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch metadata:', error);
    return null;
  }
};

export const generateSVGFromGenome = (genome: number[]) => {
  // Generate on-chain SVG based on genes
  // This is a simplified example
  const color = `#${genome[0].toString(16).padStart(6, '0')}`;
  return `
    <svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
      <rect width="400" height="400" fill="${color}"/>
      <circle cx="200" cy="200" r="${genome[1] % 100}" fill="#fff" opacity="0.5"/>
      <text x="200" y="210" text-anchor="middle" fill="white" font-size="24">
        #${genome[2] % 1000}
      </text>
    </svg>
  `;
};