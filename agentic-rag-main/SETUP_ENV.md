# Environment Setup Guide

## Security Notice

⚠️ **IMPORTANT**: All API keys and credentials have been moved to environment variables for security.

## Quick Setup

1. **Copy the environment template:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` and add your actual API keys:**
   ```bash
   nano .env  # or use your preferred editor
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Required API Keys

The following API keys need to be configured in your `.env` file:

### 1. OpenRouter API Key
- **Variable**: `OPENROUTER_API_KEY`
- **Purpose**: Used for LLM inference via OpenRouter
- **Get it from**: https://openrouter.ai/

### 2. Tavily API Key
- **Variable**: `TAVILY_API_KEY`
- **Purpose**: Used for web search functionality
- **Get it from**: https://tavily.com/

### 3. LlamaCloud API Key
- **Variable**: `LLAMA_CLOUD_API_KEY`
- **Purpose**: Used for document extraction with LlamaExtract
- **Get it from**: https://cloud.llamaindex.ai/

### 4. Neo4j Configuration
- **Variables**: 
  - `NEO4J_URI`: Your Neo4j database URI
  - `NEO4J_USER`: Your Neo4j username (usually "neo4j")
  - `NEO4J_PASSWORD`: Your Neo4j password
- **Purpose**: Graph database for tax knowledge graph
- **Get it from**: https://neo4j.com/

## Files Modified

The following files have been updated to use environment variables:

- ✅ `ragv5.py` - Main RAG agent (OpenRouter, Tavily)
- ✅ `neo.py` - Neo4j graph database connection
- ✅ `inp.py` - LlamaCloud extraction
- ✅ `requirements.txt` - Added `python-dotenv`

## Security Best Practices

1. **Never commit `.env`** - It's already in `.gitignore`
2. **Use `.env.example`** - Share this template instead of actual keys
3. **Rotate keys regularly** - Especially if they were previously committed
4. **Use different keys** - For development, staging, and production

## Running the Application

After setting up your `.env` file:

```bash
# Start the backend
cd backend
python main.py

# Or use uvicorn directly
uvicorn backend.main:app --reload
```

## Troubleshooting

If you see errors like:
- `OPENROUTER_API_KEY not found in environment variables`
- `Neo4j credentials not found in environment variables`

Make sure:
1. Your `.env` file exists in the project root
2. All required variables are set
3. There are no typos in variable names
4. You've restarted your application after creating/modifying `.env`
