import asyncio
from database import transaction_collection

async def main():
    count = await transaction_collection.count_documents({})
    print(f"Total transactions loaded: {count}")

if __name__ == "__main__":
    asyncio.run(main())
