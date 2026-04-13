import asyncio
import random
from datetime import datetime, timedelta
from database import transaction_collection

# Indian Names for realism
FIRST_NAMES = ["Amit", "Rahul", "Priya", "Sneha", "Vikram", "Anjali", "Rohan", "Neha", "Karan", "Pooja", "Suresh", "Ramesh", "Deepa", "Kavita", "Sanjay"]
LAST_NAMES = ["Sharma", "Verma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Rao", "Das", "Joshi", "Yadav", "Nair"]

def generate_random_name():
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"

async def seed_50000_transactions():
    print("🚀 Starting 50,000 Transaction Data Seed...")
    
    # We will insert in batches of 1,000 so we don't crash the memory
    batch_size = 1000
    total_injected = 0
    
    for batch in range(50):
        transactions = []
        for _ in range(batch_size):
            transactions.append({
                "transaction_id": f"TXN-SEED-{random.randint(100000, 999999)}",
                "sender_account": generate_random_name(),
                "receiver_account": generate_random_name(),
                "amount": round(random.uniform(10.0, 5000.0), 2),
                "currency": "INR",
                "timestamp": datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                "status": "APPROVED", # All seeded are normal
                "risk_score": f"{round(random.uniform(1.0, 15.0), 1)}%",
                "ip": f"192.168.{random.randint(1,255)}.{random.randint(1,255)}",
                "location": "System Generated Seed"
            })
        
        await transaction_collection.insert_many(transactions)
        total_injected += batch_size
        print(f"✅ Injected {total_injected} / 50000...")
    
    print("🎉 SEEDING COMPLETE! You now have 50k transactions dataset.")

if __name__ == "__main__":
    asyncio.run(seed_50000_transactions())
