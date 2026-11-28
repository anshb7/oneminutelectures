"""OpenAI Responses API with structured outputs."""

from typing import TypeVar

from openai import OpenAI
from pydantic import BaseModel

from .pricing import step_cost
from .skills import instructions_for

T = TypeVar("T", bound=BaseModel)


class OpenAILLM:
    def __init__(self, model: str, reasoning_effort: str):
        self.client = OpenAI()
        self.model = model
        self.reasoning_effort = reasoning_effort
        self.usage: list[dict] = []  # one entry per call, for cost tracking

    def generate(self, skill: str, input: str, schema: type[T], *, web_search: bool = False) -> tuple[T, set[str]]:
        """Run one skill. Returns the parsed output and the URLs web search visited."""
        response = self.client.responses.parse(
            model=self.model,
            instructions=instructions_for(skill),
            input=input,
            text_format=schema,
            reasoning={"effort": self.reasoning_effort},
            **({"tools": [{"type": "web_search"}], "include": ["web_search_call.action.sources"]} if web_search else {}),
        )

        searches = [item for item in response.output if item.type == "web_search_call"]
        usage = response.usage
        cached = usage.input_tokens_details.cached_tokens
        self.usage.append({
            "step": skill,
            "input_tokens": usage.input_tokens,
            "cached_input_tokens": cached,
            "output_tokens": usage.output_tokens,
            "reasoning_tokens": usage.output_tokens_details.reasoning_tokens,
            "web_searches": len(searches),
            "cost_usd": step_cost(self.model, usage.input_tokens, cached, usage.output_tokens, len(searches)),
        })

        if response.output_parsed is None:
            raise RuntimeError(f"{skill}: no structured output (status: {response.status})")

        visited = set()
        for item in searches:
            if item.action.type == "search":
                visited.update(s.url for s in item.action.sources or [])
            elif getattr(item.action, "url", None):
                visited.add(item.action.url)
        return response.output_parsed, visited
