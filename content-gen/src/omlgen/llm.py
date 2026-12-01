"""OpenAI Responses API with structured outputs."""

import atexit
import logging
import uuid
from typing import TypeVar

from openai import OpenAI
from pydantic import BaseModel

from . import config
from .pricing import step_cost
from .skills import instructions_for

T = TypeVar("T", bound=BaseModel)
logger = logging.getLogger(__name__)

if config.POSTHOG_PROJECT_API_KEY and config.POSTHOG_HOST:
    from posthog import Posthog
    from posthog.ai.openai import OpenAI as PostHogOpenAI

    posthog_client = Posthog(
        config.POSTHOG_PROJECT_API_KEY,
        host=config.POSTHOG_HOST,
        privacy_mode=False,
    )
    atexit.register(posthog_client.shutdown)
else:
    posthog_client = None
    if config.ENV != "prod":
        if not config.POSTHOG_PROJECT_API_KEY:
            logger.warning(
                "POSTHOG_PROJECT_API_KEY variable required by PostHog is missing or un-configured, "
                "this causes events to be silently missed. This error stops appearing once "
                "POSTHOG_PROJECT_API_KEY is configured"
            )
        if not config.POSTHOG_HOST:
            logger.warning(
                "POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes "
                "events to be silently missed. This error stops appearing once POSTHOG_HOST is configured"
            )


class OpenAILLM:
    def __init__(self, model: str, reasoning_effort: str):
        self.client = PostHogOpenAI(posthog_client=posthog_client) if posthog_client else OpenAI()
        self.ai_session_id = str(uuid.uuid4())
        self.ai_trace_id = str(uuid.uuid4())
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
            **(
                {
                    "posthog_trace_id": self.ai_trace_id,
                    "posthog_properties": {"$ai_session_id": self.ai_session_id},
                }
                if posthog_client
                else {}
            ),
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
                # Data sources such as the built-in finance API have no URL, so they can't be cited; skip them.
                visited.update(s.url for s in item.action.sources or [] if getattr(s, "url", None))
            elif getattr(item.action, "url", None):
                visited.add(item.action.url)
        return response.output_parsed, visited
