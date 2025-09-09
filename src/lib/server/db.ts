import { MongoClient } from "mongodb";
import { MONGO_DB, MONGO_URI } from "$env/static/private";

// Extend globalThis to include _mongoClientPromise
declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!globalThis._mongoClientPromise) {
  client = new MongoClient(MONGO_URI);
  globalThis._mongoClientPromise = client.connect();
}

clientPromise = globalThis._mongoClientPromise;

async function getDb() {
  const client = await clientPromise;
  return client.db(MONGO_DB);
}


const db = await getDb();

export { db };