from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import Transaction
from database import transaction_collection
import hashlib
from datetime import datetime, timedelta
from collections import Counter
import math
import random
import urllib.request
import json

app = FastAPI()

# Fake Threat Locations for the demo
THREAT_ZONES = [
    {"ip": "185.10.25.1", "lat": 55.7558, "lng": 37.6173, "city": "Moscow", "country": "RUS"},
    {"ip": "218.77.10.4", "lat": 39.9042, "lng": 116.4074, "city": "Beijing", "country": "CHN"},
    {"ip": "104.24.11.9", "lat": 38.9072, "lng": -77.0369, "city": "Washington DC", "country": "USA"},
    {"ip": "46.101.8.2", "lat": 51.5074, "lng": -0.1278, "city": "London", "country": "GBR"},
    {"ip": "177.10.4.1", "lat": -23.5505, "lng": -46.6333, "city": "Sao Paulo", "country": "BRA"},
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/v1/transactions/")
async def process_transaction(txn: Transaction):
    txn_data = txn.model_dump()
    
    # REAL-WORLD GEOLOCATION TRACKING
    try:
        with urllib.request.urlopen("http://ip-api.com/json/") as response:
            geo_data = json.loads(response.read().decode())
            txn_data["ip_address"] = geo_data.get("query", "127.0.0.1")
            txn_data["lat"] = geo_data.get("lat", 0.0)
            txn_data["lng"] = geo_data.get("lon", 0.0)
            txn_data["location"] = f"{geo_data.get('city', 'Unknown')}, {geo_data.get('country', 'Unknown')}"
    except Exception as e:
        txn_data["ip_address"] = "127.0.0.1"
        txn_data["lat"], txn_data["lng"] = 0.0, 0.0
        txn_data["location"] = "Local Network"

    # Time handling
    if isinstance(txn.timestamp, str):
        current_time = datetime.fromisoformat(txn.timestamp.replace("Z", "+00:00"))
    else:
        current_time = txn.timestamp
    
    txn_data['timestamp'] = current_time
    await transaction_collection.insert_one(txn_data.copy())

    # CYBERSECURITY LOGIC
    time_threshold = current_time - timedelta(minutes=15)
    
    sender_clean = txn.sender_account.strip()
    receiver_clean = txn.receiver_account.strip()

    fraud_ring = [sender_clean, receiver_clean] if receiver_clean else [sender_clean]
    current_search_target = sender_clean
    
    for _ in range(5):
        previous_leg = await transaction_collection.find_one({
            "receiver_account": current_search_target,
            "amount": txn.amount,
            "timestamp": {"$gte": time_threshold, "$lt": current_time}
        })
        
        if previous_leg and previous_leg["sender_account"].strip():
            fraud_ring.insert(0, previous_leg["sender_account"].strip())
            current_search_target = previous_leg["sender_account"].strip()
        else:
            break

    # Decision
    is_fraud = len(fraud_ring) >= 4
    status = "FLAGGED" if is_fraud else "APPROVED"
    risk_score = 95.5 if is_fraud else 12.0
    
    # Hash
    ring_string = "->".join(fraud_ring) + str(txn.amount)
    secure_hash = hashlib.sha256(ring_string.encode()).hexdigest()

    return {
        "transaction_id": txn.transaction_id,
        "status": status,
        "risk_score": f"{risk_score}%",
        "secure_hash": secure_hash,
        "fraud_ring": fraud_ring,
        "chain_length": len(fraud_ring),
        "lat": txn_data["lat"],
        "lng": txn_data["lng"],
        "location": txn_data["location"],
        "ip": txn_data["ip_address"]
    }

# --- NEW FEATURE: Benford's Law Analysis ---
@app.get("/api/v1/forensics/benford")
async def check_benford():
    cursor = transaction_collection.find({}, {"amount": 1})
    amounts = [doc["amount"] for doc in await cursor.to_list(length=1000)]
    
    if not amounts: return {"status": "No data"}

    first_digits = [int(str(abs(a))[0]) for a in amounts if a != 0]
    counts = Counter(first_digits)
    
    expected = {i: math.log10(1 + 1/i) * 100 for i in range(1, 10)}
    actual = {i: (counts[i] / len(first_digits)) * 100 for i in range(1, 10)}
    
    return {
        "expected": expected,
        "actual": actual,
        "anomaly_detected": any(abs(actual.get(i, 0) - expected[i]) > 10 for i in range(1, 10))
    }

# --- NEW FEATURE: Network Graph Data ---
@app.get("/api/v1/network/graph")
async def get_graph():
    cursor = transaction_collection.find({}, {"sender_account": 1, "receiver_account": 1, "amount": 1})
    txs = await cursor.to_list(length=1000)
    
    nodes = set()
    links = []
    
    for t in txs:
        nodes.add(t["sender_account"])
        nodes.add(t["receiver_account"])
        links.append({
            "source": t["sender_account"],
            "target": t["receiver_account"],
            "value": t["amount"]
        })
    
    return {
        "nodes": [{"id": n, "name": n, "val": 1} for n in nodes],
        "links": links
    }

@app.delete("/api/v1/database/purge")
async def purge_database():
    result = await transaction_collection.delete_many({})
    return {
        "status": "System Purged", 
        "deleted_count": result.deleted_count
    }