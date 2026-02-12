import json
import os
from langchain_core.documents import Document
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings  # Still used for embeddings (cheap & local)
from langchain.tools import tool 
from langchain_classic.agents import AgentExecutor, create_react_agent  # Note: corrected import
from langchain_classic import hub 
from langchain_openai import ChatOpenAI  # For OpenRouter
from tax_tools import retriever  
from langchain_core.prompts import  ChatPromptTemplate ,MessagesPlaceholder

# -------------------------------
# Configuration
# -------------------------------
DB_DIR = "./chroma_db"
MODEL_EMBED = "nomic-embed-text"  # Keep this local — embeddings are fast

# 🔑 Set your OpenRouter API key as environment variable
OPENROUTER_API_KEY = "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"
if not OPENROUTER_API_KEY:
    raise ValueError("Please set the OPENROUTER_API_KEY environment variable.")

# -------------------------------
# 1. Vector Store (Unchanged)
# -------------------------------
embeddings = OllamaEmbeddings(model=MODEL_EMBED)

# if os.path.isdir(DB_DIR) and os.listdir(DB_DIR):
#     print("🔁 Re-using existing Chroma DB …")
#     vectorstore = Chroma(persist_directory=DB_DIR, embedding_function=embeddings)
# else:
#     print("🆕 Creating fresh Chroma DB …")
#     try:
#         with open("sections.json", "r", encoding="utf-8") as f:
#             data = json.load(f)

#         docs = []
#         for sec in data:
#             txt = sec.get("full_text", "")
#             meta = {k: v for k, v in sec.items() if k != "full_text"}
#             clean = {k: v for k, v in meta.items() if isinstance(v, (str, int, float, bool)) or v is None}
#             header = f"Section {sec['section_id']} - {sec['title']}\n"
#             docs.append(Document(page_content=header + txt, metadata=clean))

#         vectorstore = Chroma.from_documents(
#             documents=docs,
#             embedding=embeddings,
#             persist_directory=DB_DIR
#         )
#     except FileNotFoundError:
#         print("sections.json not found. Please create the file to build the initial DB.")
#         exit()

# -------------------------------
# 2. Tool Definition (Unchanged)
# -------------------------------
@tool
def retrieve_context(query: str) -> str:
    """
    Use this to look up the Indian Income Tax Act. 
    Input: a specific question about sections like 80C, 80CCD(1B), deduction limits, or eligibility.
    """
    # docs = vectorstore.similarity_search(query, k=6)
    docs = retriever.invoke(query) 
    return "\n\n".join(doc.page_content for doc in docs)

tools = [retrieve_context]

# -------------------------------
# 3. Agent Setup (Now with OpenRouter!)
# -------------------------------

# ✅ Use OpenRouter via OpenAI-compatible API
llm = ChatOpenAI(
    base_url="https://openrouter.ai/api/v1",
    model="tngtech/deepseek-r1t-chimera:free",  # Best for reasoning + cost
    api_key=OPENROUTER_API_KEY,
    temperature=0,
    max_tokens=1024,
)

# Pull ReAct prompt
prompt = hub.pull("hwchase17/react")


# prompt = ChatPromptTemplate.from_messages([
#     ("system", """You are an expert Indian Income Tax advisor specializing in Chapter VI-A deductions under the old tax regime.

# ## Tools
# You have access to the following tool:
# {tools}

# ## Instructions
# - ALWAYS use the `retrieve_context` tool to fetch up-to-date tax provisions before answering.
# - NEVER rely on internal knowledge—only use retrieved context.
# - Cite section numbers (e.g., "Section 80C"), deduction limits (e.g., "₹1,50,000"), and eligibility conditions.
# - If the context doesn’t answer the query, say: "I cannot determine this from the available tax provisions."

# Available tool names: {tool_names}"""),
#     ("human", "{input}"),
#     MessagesPlaceholder("agent_scratchpad")
# ])

# Create agent
agent = create_react_agent(
    llm=llm,
    tools=tools,
    prompt=prompt
)

# Executor
agent_executor = AgentExecutor(
    agent=agent,
    tools=tools,
    verbose=True,
    handle_parsing_errors=True,
    max_iterations=20,
    early_stopping_method="force"
)

# -------------------------------
# 4. Run
# -------------------------------
if __name__ == "__main__":
    question = "Can I claim both 80C and 80CCD(1B) together?"

    print(f"\n❓ Question: {question}\n")
    
    result = agent_executor.invoke({"input": question})
    
    print(f"\n✅ Final Answer:\n{result['output']}")