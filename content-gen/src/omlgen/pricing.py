"""OpenAI prices in USD, used to cost each run.

Source: https://developers.openai.com/api/docs/pricing (checked 2026-11-27). Update when prices change.
Reasoning tokens are included in output tokens. Web search content tokens are included in input tokens.
"""

# USD per 1M tokens (standard tier, prompts up to 272K tokens).
TOKEN_PRICES = {
    "gpt-5.5": {"input": 5.00, "cached_input": 0.50, "output": 30.00},
}

# Built-in web search tool: $10 per 1,000 calls.
WEB_SEARCH_PER_CALL = 0.01


def step_cost(model: str, input_tokens: int, cached_input_tokens: int, output_tokens: int, web_searches: int) -> float | None:
    """Cost of one model call, or None if the model has no price above."""
    prices = TOKEN_PRICES.get(model)
    if prices is None:
        return None
    uncached = input_tokens - cached_input_tokens
    return (
        uncached * prices["input"] / 1_000_000
        + cached_input_tokens * prices["cached_input"] / 1_000_000
        + output_tokens * prices["output"] / 1_000_000
        + web_searches * WEB_SEARCH_PER_CALL
    )
