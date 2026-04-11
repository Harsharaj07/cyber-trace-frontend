from pydantic import BaseModel, Field
from datetime import datetime
import hashlib
import json

class Transaction(BaseModel):
    transaction_id: str
    sender_account: str
    receiver_account: str
    # Ensure amount is strictly positive
    amount: float = Field(gt=0, description="The transaction amount must be greater than zero") 
    currency: str = "USD"
    timestamp: datetime
    location_ip: str

    def generate_hash(self) -> str:
        """
        Creates a consistent SHA-256 hash of the transaction data.
        This is the fingerprint that will eventually go to the blockchain.
        """
        # Convert the model to a dictionary, then to a JSON string for consistent hashing
        record_dict = self.model_dump(mode='json')
        record_string = json.dumps(record_dict, sort_keys=True).encode('utf-8')
        
        return hashlib.sha256(record_string).hexdigest()