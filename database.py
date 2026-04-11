from motor.motor_asyncio import AsyncIOMotorClient
import certifi

MONGO_DETAILS = "mongodb+srv://harsharngh_db_user:i78OgDFhYgQVgcXd@harsha.eal3ecm.mongodb.net/?appName=Harsha"

client = AsyncIOMotorClient(
    MONGO_DETAILS,
    tlsCAFile=certifi.where(),
    tls=True,
    tlsAllowInvalidCertificates=True 
)

database = client.fraud_detection_db
transaction_collection = database.get_collection("transactions")