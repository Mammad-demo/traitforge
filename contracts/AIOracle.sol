import "@chainlink/contracts/src/v0.8/functions/v1_0_0/FunctionsClient.sol";
import "@chainlink/contracts/src/v0.8/functions/v1_0_0/interfaces/IFunctionsRouter.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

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