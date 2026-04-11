import json
import solcx
import solcx
solcx.install_solc('0.8.19') # Matches the version in your FraudLedger.sol
from web3 import Web3

# 1. Connect to your terminal blockchain
w3 = Web3(Web3.HTTPProvider('http://127.0.0.1:8545'))

# 2. Install the specific Solidity compiler version (happens automatically in the background)
print("Installing Solidity Compiler...")
solcx.install_solc('0.8.19')

# 3. Read the Smart Contract file
with open("FraudLedger.sol", "r") as file:
    contract_source = file.read()

print("Compiling Smart Contract...")
# 4. Compile the contract
compiled_sol = solcx.compile_standard({
    "language": "Solidity",
    "sources": {"FraudLedger.sol": {"content": contract_source}},
    "settings": {"outputSelection": {"*": {"*": ["abi", "metadata", "evm.bytecode", "evm.sourceMap"]}}}
}, solc_version="0.8.19")

# Extract the ABI and Bytecode
bytecode = compiled_sol['contracts']['FraudLedger.sol']['FraudDetectionLedger']['evm']['bytecode']['object']
abi = compiled_sol['contracts']['FraudLedger.sol']['FraudDetectionLedger']['abi']

# 5. Get the first account from your terminal blockchain to act as the Admin
admin_wallet = w3.eth.accounts[0]
w3.eth.default_account = admin_wallet

print("Deploying to Terminal Blockchain...")
# 6. Deploy the contract
FraudLedger = w3.eth.contract(abi=abi, bytecode=bytecode)
tx_hash = FraudLedger.constructor().transact({'from': admin_wallet})
tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash)

contract_address = tx_receipt.contractAddress
print(f"SUCCESS! Contract Deployed At: {contract_address}")

# 7. Auto-save the config so your FastAPI backend can read it instantly
config = {
    "contract_address": contract_address,
    "admin_wallet": admin_wallet,
    "abi": abi
}

with open("blockchain_config.json", "w") as config_file:
    json.dump(config, config_file)
    
print("Configuration saved to blockchain_config.json. No copy-pasting required.")