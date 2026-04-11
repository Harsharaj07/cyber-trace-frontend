// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract FraudDetectionLedger {
    
    // --- State Variables ---
    address public bankAdmin;
    bool public isPaused;

    // --- Enums & Structs ---
    enum Status { PENDING, APPROVED, FLAGGED }

    struct TransactionRecord {
        uint256 timestamp;
        Status status;
        address loggedBy;
    }

    // --- Mappings ---
    // Maps the SHA-256 hash to its immutable record
    mapping(string => TransactionRecord) private ledger;
    // Keeps track of which backend servers are allowed to write to the blockchain
    mapping(address => bool) public authorizedNodes;

    // --- Events (For real-time frontend monitoring) ---
    event TransactionLogged(string indexed secureHash, Status status, uint256 timestamp);
    event FraudAlertTriggered(string indexed secureHash, address node);
    event EmergencyStopToggled(bool isPaused);

    // --- Modifiers (Security Checks) ---
    modifier onlyAdmin() {
        require(msg.sender == bankAdmin, "SECURITY BREACH: Only Admin can perform this action.");
        _;
    }

    modifier onlyAuthorizedNode() {
        require(authorizedNodes[msg.sender] == true, "ACCESS DENIED: Node not authorized.");
        _;
    }

    modifier contractNotPaused() {
        require(!isPaused, "SYSTEM HALTED: Contract is currently paused due to an emergency.");
        _;
    }

    // --- Constructor ---
    constructor() {
        bankAdmin = msg.sender; // The wallet that deploys this contract becomes the Admin
        authorizedNodes[msg.sender] = true; // Authorize the deployer by default
    }

    // --- Admin Functions ---
    
    // Allow the admin to add new Python backend servers to the network
    function authorizeBackendNode(address _node) external onlyAdmin {
        authorizedNodes[_node] = true;
    }

    // The Circuit Breaker
    function toggleEmergencyStop() external onlyAdmin {
        isPaused = !isPaused;
        emit EmergencyStopToggled(isPaused);
    }

    // --- Core Logging Function ---
    
    function logTransactionHash(string memory _secureHash, uint8 _statusCode) external onlyAuthorizedNode contractNotPaused {
        // Prevent overwriting existing records
        require(ledger[_secureHash].timestamp == 0, "DATA INTEGRITY ERROR: Hash already exists.");

        Status txnStatus = Status(_statusCode);

        // Save to the immutable ledger
        ledger[_secureHash] = TransactionRecord({
            timestamp: block.timestamp,
            status: txnStatus,
            loggedBy: msg.sender
        });

        // Broadcast the event
        emit TransactionLogged(_secureHash, txnStatus, block.timestamp);

        // If it's flagged as fraud, trigger the global alarm
        if (txnStatus == Status.FLAGGED) {
            emit FraudAlertTriggered(_secureHash, msg.sender);
        }
    }

    // --- Verification Function ---
    
    // Allows anyone (auditors, users) to verify a hash's status
    function verifyHash(string memory _secureHash) external view returns (uint256, Status, address) {
        TransactionRecord memory record = ledger[_secureHash];
        require(record.timestamp != 0, "RECORD NOT FOUND: Hash does not exist on this ledger.");
        
        return (record.timestamp, record.status, record.loggedBy);
    }
}