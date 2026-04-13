from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from models import Transaction
from database import transaction_collection
import hashlib
from datetime import datetime, timedelta
from collections import Counter
import math
import urllib.request
import json
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.application import MIMEApplication
import base64

app = FastAPI()

# ---------------------------------------------------------
# Models & Configuration
# ---------------------------------------------------------
class EmailAlert(BaseModel):
    transaction_id: str
    admin_email: str
    pdf_base64: str
    risk_score: str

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

# ---------------------------------------------------------
# API Routes
# ---------------------------------------------------------

@app.post("/api/v1/transactions")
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

    # --- CYBERSECURITY LOGIC (Calculated BEFORE saving to DB) ---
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

    # Apply the AI decisions to the data
    txn_data["status"] = status
    txn_data["risk_score"] = f"{risk_score}%"
    txn_data["secure_hash"] = secure_hash
    txn_data["fraud_ring"] = fraud_ring

    # --- NOW SAVE TO DATABASE ---
    await transaction_collection.insert_one(txn_data)

    return {
        "transaction_id": txn.transaction_id,
        "amount": txn.amount, 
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

# --- NEW FEATURE: 3D Network Graph Data ---
# --- NEW FEATURE: 3D Network Graph Data ---
@app.get("/api/v1/network/graph")
async def get_graph():
    # Fetch data
    flagged_cursor = transaction_collection.find({"status": "FLAGGED"})
    flagged_txs = await flagged_cursor.to_list(length=100)
    
    normal_cursor = transaction_collection.find({"status": "APPROVED"}).limit(2000)
    normal_txs = await normal_cursor.to_list(length=2000)
    
    nodes_dict = {}
    links_dict = {}
    
    # 1. Process normal transactions first (White/Cyan nodes)
    for t in normal_txs:
        sender = t["sender_account"]
        receiver = t["receiver_account"]
        
        if sender not in nodes_dict:
            nodes_dict[sender] = {"id": sender, "group": "normal", "val": 1}
        if receiver not in nodes_dict:
            nodes_dict[receiver] = {"id": receiver, "group": "normal", "val": 1}
            
        link_key = f"{sender}->{receiver}"
        if link_key not in links_dict:
            links_dict[link_key] = {"source": sender, "target": receiver, "isFraud": False, "amount": t["amount"]}

    # 2. Process flagged transactions and OVERRIDE with Red
    for t in flagged_txs:
        ring = t.get("fraud_ring", [])
        if not ring:
            ring = [t["sender_account"], t["receiver_account"]]
            
        # Force all nodes in the chain to be RED
        for node in ring:
            nodes_dict[node] = {"id": node, "group": "fraud", "val": 2}
            
        # Force all links connecting the chain to be RED
        for i in range(len(ring) - 1):
            sender = ring[i]
            receiver = ring[i+1]
            link_key = f"{sender}->{receiver}"
            
            links_dict[link_key] = {
                "source": sender,
                "target": receiver,
                "isFraud": True,
                "amount": t["amount"]
            }
            
    return {
        "nodes": list(nodes_dict.values()),
        "links": list(links_dict.values())
    }

@app.delete("/api/v1/database/purge")
async def purge_database():
    result = await transaction_collection.delete_many({})
    return {
        "status": "System Purged", 
        "deleted_count": result.deleted_count
    }

@app.post("/api/v1/email-alert")
async def send_email_alert(alert: EmailAlert):
    # --- ENTERPRISE SMTP CONFIGURATION ---
    SENDER_EMAIL = "harshavardhan.nghalli0123@gmail.com" 
    APP_PASSWORD = "gyorzukjjlqdecli" # <-- REPLACE THIS if you revoked the old one!
    
    try:
        # 1. Construct the Email
        msg = MIMEMultipart()
        msg['From'] = SENDER_EMAIL
        msg['To'] = alert.admin_email
        msg['Subject'] = f"🚨 CRITICAL FRAUD ALERT: {alert.transaction_id}"
        
        body = f"""
        CYBER-TRACE AUTOMATED ALERT
        
        A highly suspicious transaction ({alert.transaction_id}) has been intercepted.
        Risk Score: {alert.risk_score}
        
        The Blockchain Forensic PDF Report is attached to this email.
        Please review immediately.
        """
        msg.attach(MIMEText(body, 'plain'))
        
        # 2. Attach the PDF
        pdf_bytes = base64.b64decode(alert.pdf_base64)
        pdf_attachment = MIMEApplication(pdf_bytes, _subtype="pdf")
        pdf_attachment.add_header('Content-Disposition', 'attachment', filename=f"Incident_{alert.transaction_id}.pdf")
        msg.attach(pdf_attachment)
        
        # 3. Send via Gmail SMTP Server
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(SENDER_EMAIL, APP_PASSWORD)
        server.send_message(msg)
        server.quit()
        
        return {"status": "Alert Sent"}
    except Exception as e:
        print(f"SMTP Error: {e}")
        return {"status": "Failed", "error": str(e)}