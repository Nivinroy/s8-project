# Tax Advisor Agentic RAG - Technical Report

## 1. Executive Summary

The **Tax Advisor Agentic RAG** application is an advanced AI-powered system designed to provide expert guidance on the Indian Income Tax Act (specifically Chapter VI-A deductions and the Old Regime). Unlike traditional chatbots that rely solely on pre-trained knowledge, this system employs an **Agentic ReAct (Reasoning + Acting)** architecture. This allows the AI to autonomously plan, select appropriate tools—ranging from hybrid vector retrieval and knowledge graph queries to live web searches—and synthesize accurate, legally-cited answers.

The primary goal is to democratize access to complex tax knowledge, ensuring users receive precise, context-aware, and up-to-date advice. The system combines the semantic understanding of Large Language Models (LLMs) with the factual rigor of a curated legal database and structured knowledge relationships.

## 2. System Architecture

The system follows a modular microservices-like architecture, separating the frontend user experience from the complex backend reasoning engine.

### High-Level Components

*   **Frontend**: A responsive React-based web interface (built with Vite) that handles user interactions and displays streaming responses.
*   **Backend API**: A FastAPI server that acts as the gateway, managing API requests, CORS policies, and routing queries to the agent core.
*   **Agent Core**: The "brain" of the system, built on LangChain's ReAct framework. It orchestrates the decision-making process, invoking tools as needed.
*   **Data Layer**:
    *   **Vector Store (Qdrant)**: Stores chunked legal text with dense embeddings and sparse vectors for hybrid retrieval.
    *   **Knowledge Graph (Neo4j)**: Models complex relationships between tax sections (e.g., "Section A co-claimable with Section B").
*   **External Integrations**:
    *   **LLM Provider**: DeepSeek R1T Chimera (via OpenRouter) for high-reasoning capabilities.
    *   **Web Search**: Tavily API for retrieving real-time information not present in the static knowledge base.
    *   **Embeddings**: Ollama (running locally with `nomic-embed-text`) for privacy-preserving and efficient vector generation.

## 3. Component Details

### 3.1 Frontend Layer
The frontend is designed for simplicity and responsiveness. Built with **React** and **TypeScript**, it ensures type safety and a robust development experience. **Vite** is used as the build tool for lightning-fast hot module replacement (HMR) and optimized production builds.

*   **Key Features**:
    *   Chat interface with real-time feedback.
    *   Markdown rendering for formatted answers (tables, lists, bold text).
    *   Error handling for network or API failures.

### 3.2 Backend Layer (`backend/main.py`)
The backend is a lightweight **FastAPI** application. It exposes a RESTful endpoint (`POST /api/chat`) that accepts user queries and returns the agent's final response.
*   **Middleware**: CORS middleware is configured to allow cross-origin requests, essential for separating frontend and backend development environments.
*   **Pydantic Models**: Strictly typed request (`ChatRequest`) and response (`ChatResponse`) models ensure data validation.

### 3.3 Agent Core (`ragv5.py`)
This is the heart of the application. The `TaxAdvisorAgent` class initializes a **LangChain ReAct Agent**.
*   **Prompt Engineering**: A carefully crafted system prompt instructs the LLM to think step-by-step ("Thought"), choose a tool ("Action"), and observe the output ("Observation"). This loop continues until a "Final Answer" is derived.
*   **Max Iterations**: The agent is limited to 15 steps to prevent infinite loops while allowing sufficient depth for complex queries.

## 4. Data & Retrieval Strategy

One of the system's key differentiators is its **Hybrid Retrieval Strategy**, implemented in `tax_tools.py`.

### 4.1 Hybrid Vector Search (Qdrant)
Standard semantic search often misses specific keywords (like exact section numbers "80CCD"). To address this, the system uses:
1.  **Dense Retrieval**: Uses `nomic-embed-text` embeddings to find conceptually similar documents.
2.  **Sparse Retrieval**: Uses BM25-style sparse vectors to match exact keywords.
3.  **Reciprocal Rank Fusion (RRF)**: A fusion algorithm that merges results from both dense and sparse searches to produce a superior ranking.

### 4.2 Knowledge Graph (Neo4j)
Legal data is highly interconnected. The system uses **Neo4j** to model these connections explicitly. The `query_tax_graph` tool allows the agent to answer questions like:
*   *"What is the hierarchy of Chapter VI-A?"*
*   *"Can Section 80C and 80D be claimed together?"*
The graph schema includes nodes like `Section`, `Chapter`, and `Topic`, connected by relationships such as `RELATED_TO`, `PART_OF`, and `CAN_BE_CLAIMED_WITH`.

## 5. Request Flow Lifecycle

1.  **User Input**: User asks, "Can I claim ₹50,000 for NPS?"
2.  **API Gateway**: Frontend sends `POST` request to FastAPI.
3.  **Agent Initialization**: The query is passed to the `TaxAdvisorAgent`.
4.  **Reasoning Loop**:
    *   *Step 1*: Agent thinks, "I need to check the limits for NPS." Action: `retrieve_context("NPS deduction limit")`.
    *   *Step 2*: Tool returns relevant text from Qdrant (Section 80CCD(1B)).
    *   *Step 3*: Agent analyzes text. Thinks, "I found the limit is ₹50,000. I have enough info."
5.  **Final Response**: Agent generates a natural language answer citing the section.
6.  **Delivery**: FastAPI returns the answer to the Frontend to display.

## 6. Setup and Deployment

The project is designed for ease of setup with automated scripts.

*   **Prerequisites**: Python 3.10+, Node.js, Neo4j, and Ollama.
*   **Environment**: A `.env` file manages sensitive keys (OpenRouter, Tavily, Neo4j creds).
*   **Automation**: `server.ps1` (Windows) automates virtual environment creation, dependency installation, and server startup.

## 7. Future Considerations
*   **Streaming Responses**: Currently, the API waits for the full answer. Implementing Server-Sent Events (SSE) would improve perceived latency.
*   **User Profiles**: Adding authentication to personalize tax advice based on income brackets.
*   **Expanded Knowledge Base**: extending beyond Chapter VI-A to cover Capital Gains, House Property, etc.

---
*This report was generated by the Agentic AI Assistant based on codebase analysis.*
