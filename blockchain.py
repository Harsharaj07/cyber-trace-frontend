import json
from web3 import Web3

# 1. Connect to the terminal blockchain (npx ganache runs on port 8545 by default)
w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))

# 2. Load the auto-generated config from deploy.py
try:
    with open("blockchain_config.json", "r") as file:
        config = json.load(file)
        
    CONTRACT_ADDRESS = config["contract_address"]
    ADMIN_WALLET = config["admin_wallet"]
    CONTRACT_ABI = config["abi"]

    # 3. Initialize the contract dynamically
    contract = w3.eth.contract(address=CONTRACT_ADDRESS, abi=CONTRACT_ABI)
    print(f"Blockchain connected successfully to contract: {CONTRACT_ADDRESS}")

except FileNotFoundError:
    print("WARNING: blockchain_config.json not found. Did you run deploy.py?")
    contract = None

def send_hash_to_blockchain(secure_hash: str, status_code: int):
    """
    Sends the secure SHA-256 hash to the local Ganache blockchain.
    Status Codes: 1 = APPROVED, 2 = FLAGGED
    """
    if not contract:
        print("Blockchain contract not initialized.")
        return None

    try:
        # Build the transaction
        txn = contract.functions.logTransactionHash(secure_hash, status_code).build_transaction({
            'from': ADMIN_WALLET,
            'nonce': w3.eth.get_transaction_count(ADMIN_WALLET),
            'gas': 2000000,
            'gasPrice': w3.to_wei('50', 'gwei')
        })

        # Send it to the network 
        # (Terminal Ganache auto-unlocks accounts, so we don't need to manually sign with a Private Key!)
        tx_hash = w3.eth.send_transaction(txn)
        
        # Wait for the transaction to be finalized and get the receipt
        receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
        
        # Return the blockchain receipt hash (This is your permanent proof)
        return w3.to_hex(receipt.transactionHash)
    
    except Exception as e:
        print(f"Blockchain Error: {e}")
        return None