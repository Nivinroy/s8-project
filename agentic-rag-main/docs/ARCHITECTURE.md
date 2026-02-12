# System Architecture

```mermaid
graph TD
    subgraph Frontend_Group ["Frontend (React + Vite)"]
        UI["User Interface"]
        Chat["Chat Component"]
    end

    subgraph Backend_Group ["Backend (FastAPI)"]
        API["FastAPI Server"]
        Middleware["CORS Middleware"]
    end

    subgraph Core_Group ["Agent Core (LangChain)"]
        Agent["ReAct Agent"]
        Prompt["Prompt Template"]
        LLM_Client["ChatOpenAI Client"]
    end

    subgraph External_Group ["External Services"]
        DeepSeek["DeepSeek R1T Chimera<br/>(via OpenRouter)"]
        Tavily["Tavily Search API"]
        Ollama["Ollama (Local)"]
    end

    subgraph Data_Group ["Data & Storage"]
        Qdrant[("Qdrant Vector DB")]
        Neo4j[("Neo4j Graph DB")]
        EmbedModel["Nomic-Embed-Text"]
    end

    UI --> Chat
    Chat -->|POST /api/chat| API
    API --> Middleware
    Middleware --> Agent

    Agent -->|Reasoning| LLM_Client
    LLM_Client -->|API Call| DeepSeek

    Agent -->|Tool Selection| Tools{"Tools"}

    Tools -->|retrieve_context| HybridRetriever["Hybrid Retriever"]
    HybridRetriever -->|Embed Query| EmbedModel
    EmbedModel -->|Vector Search| Qdrant
    HybridRetriever -->|Sparse Search| Qdrant
    EmbedModel -.-> Ollama

    Tools -->|query_tax_graph| GraphTool["Graph Query Tool"]
    GraphTool -->|Cypher Query| Neo4j

    Tools -->|web_search| WebTool["Web Search Tool"]
    WebTool -->|Search| Tavily

    style Frontend_Group fill:#e1f5fe,stroke:#01579b
    style Backend_Group fill:#e8f5e9,stroke:#2e7d32
    style Data_Group fill:#fff3e0,stroke:#e65100
    style External_Group fill:#f3e5f5,stroke:#7b1fa2
```
