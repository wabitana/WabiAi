const { PineconeClient } = require("@pinecone-database/pinecone");
require("dotenv").config();
const fetch = globalThis.fetch || require("node-fetch");

const client = new PineconeClient();
let initialized = false;

function makeHostWrapper(host, apiKey) {
  let base = host;
  if (!base.startsWith("http")) base = `https://${base}`;
  if (!base.endsWith("/")) base += "/";

  const headers = { "Api-Key": apiKey, "Content-Type": "application/json" };

  return {
    async upsert({ upsertRequest }) {
      const url = `${base}vectors/upsert`;
      const body = JSON.stringify(upsertRequest || {});
      const res = await fetch(url, { method: "POST", headers, body });
      if (!res.ok) throw new Error(`Upsert failed: ${res.status} ${res.statusText}`);
      return res.json();
    },
    async query({ queryRequest }) {
      const url = `${base}query`;
      const body = JSON.stringify(queryRequest || {});
      const res = await fetch(url, { method: "POST", headers, body });
      if (!res.ok) throw new Error(`Query failed: ${res.status} ${res.statusText}`);
      return res.json();
    },
    async delete({ deleteRequest }) {
      const url = `${base}vectors/delete`;
      const body = JSON.stringify(deleteRequest || {});
      const res = await fetch(url, { method: "POST", headers, body });
      if (!res.ok) throw new Error(`Delete failed: ${res.status} ${res.statusText}`);
      return res.json();
    },
  };
}

async function getIndex() {
  const apiKey = process.env.PINECONE_API_KEY;
  const environment = process.env.PINECONE_ENVIRONMENT || process.env.PINECONE_ENV || process.env.PINECONE_REGION;
  const indexName = process.env.PINECONE_INDEX_NAME || process.env.PINECONE_INDEX;
  const host = process.env.PINECONE_HOST;

  if (!apiKey) return null;

  if (host && indexName) {
    const baseHost = host.includes(indexName) ? host : `${host}`;
    return makeHostWrapper(baseHost, apiKey);
  }

  if (!environment || !indexName) return null;

  try {
    if (!initialized) {
      await client.init({ apiKey, environment });
      initialized = true;
    }
    return client.Index(indexName);
  } catch (e) {
    if (host && indexName) return makeHostWrapper(host, apiKey);
    return null;
  }
}

module.exports = { getIndex };
