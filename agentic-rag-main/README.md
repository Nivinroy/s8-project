# Tax Advisor Web App

An intelligent AI-powered Tax Advisor application that provides expert guidance on Indian Income Tax Act (Chapter VI-A deductions, Old Regime) using advanced agentic RAG architecture.

## Features

- **🤖 Agentic ReAct Architecture**: Autonomous reasoning agent that decides which tools to use based on the query
- **🔍 Hybrid Retrieval**: Combines dense (semantic) and sparse (keyword) search with RRF (Reciprocal Rank Fusion) for optimal accuracy
- **🧠 Knowledge Graph Integration**: Neo4j-powered relationship queries for understanding section dependencies and co-claimability
- **🌐 Web Search Fallback**: Tavily integration for recent tax updates and notifications not in the knowledge base
- **💬 Interactive Chat Interface**: Modern React-based UI for seamless user experience

## Tech Stack

### Backend
- **Framework:** FastAPI
- **Agent Framework:** LangChain (ReAct Agent)
- **LLM:** DeepSeek R1T Chimera (via OpenRouter)
- **Vector Store:** Qdrant (persistent local storage)
- **Embeddings:** Ollama (nomic-embed-text)
- **Graph Database:** Neo4j
- **Web Search:** Tavily API

### Frontend
- **Framework:** React + TypeScript
- **Build Tool:** Vite
- **Styling:** Modern CSS

## Prerequisites
- Python 3.10+
- Node.js & npm
- [Ollama](https://ollama.ai/) installed locally
- Neo4j Database
- API Keys:
  - OpenRouter API Key
  - Tavily API Key

## Setup & Running

### 1. Install Ollama and Pull Required Model

First, install Ollama from [https://ollama.ai/](https://ollama.ai/)

Then pull the embedding model:
```bash
ollama pull nomic-embed-text
```

Verify the model is installed:
```bash
ollama list
```

You should see `nomic-embed-text:latest` in the list.

### 2. Environment Configuration

Copy the example environment file and configure your API keys:
```bash
cp .env.example .env
```

Edit `.env` and add your actual API keys:
```env
# OpenRouter API Key (get from https://openrouter.ai/)
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxx

# Tavily API Key (get from https://tavily.com/)
TAVILY_API_KEY=tvly-xxxxxxxxxxxxx

# Neo4j Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password_here
```

### 3. Backend Setup

Navigate to the root directory and set up the Python environment:

**On Windows:**
```powershell
# Run the all-in-one setup and server script
.\server.ps1
```

**On Linux/Mac:**
```bash
# Activate virtual environment
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn backend.main:app --reload
```

The backend will start at `http://localhost:8000`.
- API Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 4. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start at `http://localhost:5173`.

## Usage

1. Open your browser to `http://localhost:5173`.
2. Type your tax question in the chat input (e.g., "Can I claim 80C and 80D together?").
3. The AI agent autonomously:
   - **Analyzes** your query using ReAct reasoning
   - **Retrieves** relevant sections from the hybrid vector store (dense + sparse search)
   - **Queries** the Neo4j knowledge graph for relationship-based questions
   - **Searches** the web (via Tavily) if needed for recent updates
   - **Synthesizes** an accurate, cited answer with legal references

## How It Works

### Agentic Architecture

This application uses a **ReAct (Reasoning + Acting) agent** powered by DeepSeek R1T Chimera. The agent autonomously decides which tools to use based on your query.

#### Available Tools

1. **`retrieve_context`** - Hybrid Vector Search
   - Combines dense embeddings (nomic-embed-text) for semantic understanding
   - Sparse BM25-style vectors for keyword matching
   - RRF (Reciprocal Rank Fusion) to merge both results
   - Filters by user type (individual/corporate) and active status
   - Returns top-6 most relevant tax sections with legal text

2. **`query_tax_graph`** - Knowledge Graph Queries
   - Queries Neo4j for relationship-based questions
   - Examples: "Which sections can be claimed together?", "What's related to NPS?"
   - Returns structured relationship data (co-claimability, mutual exclusions, hierarchies)

3. **`web_search`** - Real-time Web Search
   - Uses Tavily API for recent tax updates and notifications
   - Only invoked when vector store lacks information
   - Returns cited sources with URLs

#### ReAct Loop

```
User Query → Agent Reasoning → Tool Selection → Tool Execution → Observation → Repeat → Final Answer
```

The agent iterates up to 15 times, using its reasoning to decide:
- Which tool to call next
- What input to provide
- When it has enough information to answer


## Project Structure
```
agentic-rag/
├── backend/
│   └── main.py              # FastAPI application & REST endpoints
├── frontend/                # React + TypeScript UI
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── ragv5.py                 # Main agentic RAG logic (ReAct agent)
├── tax_tools.py             # Hybrid Qdrant retriever (dense + sparse)
├── neo.py                   # Neo4j graph query tool
├── chapter6a.jsonl          # Tax law knowledge base (Chapter VI-A)
├── qdrant_storage/          # Persistent Qdrant vector database
├── vi_a_vectorizer.pkl      # Sparse vectorizer for hybrid search
├── server.ps1               # Automated setup & start script (Windows)
├── requirements.txt         # Python dependencies
└── .env                     # Environment variables (not in git)
```

## Troubleshooting

### Backend Issues
- **401 Error (User not found):** Check that your `OPENROUTER_API_KEY` in `.env` is valid
- **Module not found errors:** Make sure you've activated the virtual environment and installed all dependencies
- **Pydantic validation errors:** Ensure you have `qdrant-client>=1.16.0` installed

### Ollama Issues
- **Model not found:** Run `ollama pull nomic-embed-text` to download the embedding model
- **Ollama not running:** Make sure Ollama is installed and the service is running

### Frontend Issues
- **Connection Refused:** Ensure the backend is running on port 8000 before sending messages
- **CORS errors:** The backend is configured to allow all origins in development mode

### General Tips
- Always run `uvicorn` from the **project root** directory, not from the `backend` folder
- Make sure both frontend and backend servers are running simultaneously
- Check the terminal logs for detailed error messages
