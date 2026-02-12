import json, os
from langchain_core.documents import Document
from langchain_chroma import Chroma
# from langchain_ollama import OllamaEmbeddings # Removed to fix import error
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from dotenv import load_dotenv

load_dotenv()
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

# dynamic paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
DB_DIR = os.path.join(ROOT_DIR, "chroma_db_openrouter")
MODEL_EMBED = "text-embedding-3-small"
# MODEL_LLM   = "llama3" # Not used anymore

# --------------------------------------------------
# 1. Embedding function (re-used for both load/create)
# --------------------------------------------------
# --------------------------------------------------
# 1. Embedding function (re-used for both load/create)
# --------------------------------------------------
embeddings = OpenAIEmbeddings(
    model=MODEL_EMBED,
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY")
)

# --------------------------------------------------
# 2. Load or create vectorstore
# --------------------------------------------------
if os.path.isdir(DB_DIR) and os.listdir(DB_DIR):      # exists and non-empty
    print("Re-using existing Chroma DB …")
    vectorstore = Chroma(persist_directory=DB_DIR, embedding_function=embeddings)
else:
    print("Creating fresh Chroma DB (one-time) …")
    # we still need the original JSON to create docs
    with open(os.path.join(BASE_DIR, "sections.json"), "r", encoding="utf-8") as f:
        data = json.load(f)

    docs = []
    for sec in data:
        txt   = sec.get("full_text", "")
        meta  = {k: v for k, v in sec.items() if k != "full_text"}
        clean = {k: v for k, v in meta.items()
                 if isinstance(v, (str, int, float, bool)) or v is None}
        header = f"Section {sec['section_id']} - {sec['title']}\n"
        docs.append(Document(page_content=header + txt, metadata=clean))

    vectorstore = Chroma.from_documents(
        documents=docs,
        embedding=embeddings,
        persist_directory=DB_DIR
    )

# --------------------------------------------------
# 3. RAG chain (identical to v1)
# --------------------------------------------------
llm = ChatOpenAI(
    base_url="https://openrouter.ai/api/v1",
    model="tngtech/deepseek-r1t-chimera:free",
    api_key=os.getenv("OPENROUTER_API_KEY"),
    temperature=0
)

prompt = ChatPromptTemplate.from_template(
    """You are an expert Indian tax advisor. Use the context below to answer.
If the context is insufficient, state what is known and what is missing.

Context:
{context}

Question: {question}
Answer:""")

def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)

retriever = vectorstore.as_retriever(search_kwargs={"k": 6})

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

# --------------------------------------------------
# 4. Quick test
# --------------------------------------------------
if __name__ == "__main__":
    q = "Can I claim both 80C and 80CCD(1B) together?"
    print(rag_chain.invoke(q))