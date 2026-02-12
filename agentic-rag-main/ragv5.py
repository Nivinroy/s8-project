import os
import sys

# Standard LangChain Imports
from langchain.agents import AgentExecutor, create_react_agent
from langchain_core.prompts import PromptTemplate
from langchain.tools import tool
from langchain_openai import ChatOpenAI

# Third-party tools
from tavily import TavilyClient

# Local modules
from tax_tools import retriever
from neo import query_tax_graph
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# -------------------------------
# Configuration
# -------------------------------
# API Keys from environment variables
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

if not OPENROUTER_API_KEY:
    raise ValueError("OPENROUTER_API_KEY not found in environment variables")
if not TAVILY_API_KEY:
    raise ValueError("TAVILY_API_KEY not found in environment variables")

# -------------------------------
# Tool Definitions
# -------------------------------
tavily_client = TavilyClient(api_key=TAVILY_API_KEY)

@tool
def web_search(query: str) -> str:
    """
    Use this ONLY if `retrieve_context` returns no relevant tax provisions
    (e.g., for recent budget updates, notifications, or external interpretations).
    """
    try:
        response = tavily_client.search(
            query=query,
            search_depth="advanced",
            include_answer=True,
            max_results=3
        )
        answer = response.get("answer", "No clear answer found.")
        sources = "\n".join(f"- {res['url']}" for res in response.get("results", [])[:3])
        return f"{answer}\n\nSources:\n{sources}"
    except Exception as e:
        return f"Web search failed: {str(e)}"

@tool
def retrieve_context(query: str) -> str:
    """
    Use this to look up the Indian Income Tax Act.
    Input: a specific question about sections like 80C, 80CCD(1B), deduction limits, or eligibility.
    """
    try:
        docs = retriever.invoke(query)
        if not docs:
            return "No relevant documents found."
        return "\n\n".join(doc.page_content for doc in docs)
    except Exception as e:
        return f"Retrieval failed: {e}"

class TaxAdvisorAgent:
    def __init__(self):
        self.tools = [retrieve_context, web_search, query_tax_graph]
        self.agent_executor = self._setup_agent()

    def _setup_agent(self):
        # Robust Prompt Template
        template = """Answer the following questions as best you can. You have access to the following tools:

{tools}

Use the following format:

Question: the input question you must answer
Thought: you should always think about what to do
Action: the action to take, should be one of [{tool_names}]
Action Input: the input to the action
Observation: the result of the action
... (this Thought/Action/Action Input/Observation can repeat N times)
Thought: I now know the final answer
Final Answer: the final answer to the original input question

IMPORTANT FORMATTING RULES:
1. The "Action" must be EXACTLY one of the tool names.
2. Do NOT use markdown (no bold **, no ticks `) in the Action field.
   - CORRECT: Action: retrieve_context
   - WRONG: Action: **retrieve_context**
   - WRONG: Action: `retrieve_context`
3. Each step is strictly: Thought -> Action -> Action Input -> Observation.

Begin!

Question: {input}
Thought:{agent_scratchpad}"""

        prompt = PromptTemplate.from_template(template)

        # LLM Initialization
        llm = ChatOpenAI(
            base_url="https://openrouter.ai/api/v1",
            model="deepseek/deepseek-chat",
            api_key=OPENROUTER_API_KEY,
            temperature=0,
            max_tokens=1024,
        )

        # Agent Creation
        agent = create_react_agent(
            llm=llm,
            tools=self.tools,
            prompt=prompt
        )

        return AgentExecutor(
            agent=agent,
            tools=self.tools,
            verbose=True,
            handle_parsing_errors=True,
            max_iterations=15,
        )

    def ask_question(self, question: str) -> str:
        try:
            result = self.agent_executor.invoke({"input": question})
            return result['output']
        except Exception as e:
            return f"An error occurred: {str(e)}"

# Singleton instance for easy import
tax_agent = TaxAdvisorAgent()

if __name__ == "__main__":
    print("\n✅ Tax Advisor Agent Initialized (CLI Mode).")
    print("💡 Ask about Section 80C, NPS, or other tax queries.")
    
    while True:
        try:
            user_input = input("Tax_Advisor> ").strip()
            if user_input.lower() in ["exit", "quit", "q"]:
                break
            if not user_input:
                continue

            print(f"⏳ Analysis in progress...")
            answer = tax_agent.ask_question(user_input)
            print(f"\n📝 Answer:\n{answer}\n")
            print("-" * 50)
            
        except KeyboardInterrupt:
            break