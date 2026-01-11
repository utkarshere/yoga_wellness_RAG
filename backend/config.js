const config = {
  
  EMBEDDING_MODEL: "text-embedding-3-small",
  CHAT_MODEL: "gpt-4o-mini",
  CHUNK_SIZE: 400,
  CHUNK_OVERLAP: 50,  
  TOP_K: 6,
  VECTOR_STORE_PATH: "../vector_store/index.json"
};

export default config;
