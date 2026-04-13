# 🛡️ CYBER-TRACE: AI-Driven Blockchain Forensic Engine  
### Next-Generation Financial Fraud Detection & Immutable Evidence Logging  

---

## 📌 Overview  

Cyber-Trace is a sophisticated cybersecurity platform disguised as a retail banking interface (**Bharat Global Bank**).  

While users perform standard banking transactions, a **background AI-powered Blockchain-integrated Heuristic Engine** continuously monitors every movement of capital to:  

- Detect fraudulent patterns  
- Flag suspicious activity  
- Immutably record financial crime evidence in real-time  

---

## 💎 Why This is a Cybersecurity Project (The Blockchain Factor)  

In traditional banking systems, records can be altered or deleted by advanced attackers.  

**Cyber-Trace eliminates this vulnerability using Blockchain principles:**

### 🔒 Immutable Evidence  
Every flagged transaction is cryptographically hashed using **SHA-256**.  
Once a fraud ring is identified, its fingerprint is stored in a **Blockchain-style Ledger** that cannot be modified.

### 🔐 Cryptographic Integrity  
All forensic reports (PDFs) are tied to the exact database state using hashing, ensuring:  
- No tampering  
- Full data integrity  

### 📜 Non-Repudiation  
Transactions are permanently recorded with mathematical proof.  
A criminal **cannot deny** their involvement.

---

## 🚀 How to Run This Project (Friend’s Guide)  

If the system is offline, follow these steps:

### 🧠 1. Start the Backend (The "Brain")  

1. Open **VS Code**  
2. Open folder: `fraud-detection-backend`  
3. Open Terminal and run:  

```bash
.\venv\Scripts\activate
uvicorn main:app --reload

🖥️ Frontend Setup
cd bank-dashboard
npm install
npm run dev
⚡ Demo Tip (Important)

To see the system detect fraud in real-time:

➡️ Perform this transaction chain:

Manoj → Ashwin → Hema → Rahul
(Amount: ₹500)

🎯 On the 4th transfer, the system will:

Trigger Blockchain fraud detection
Turn the UI RED
Log the event immutably