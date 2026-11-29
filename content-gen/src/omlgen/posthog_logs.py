"""Dedicated OpenTelemetry logger for the small set of logs sent to PostHog."""

import atexit
import logging

from . import config

logger = logging.getLogger("omlgen.posthog")

if config.POSTHOG_LOGS_TOKEN and config.POSTHOG_HOST:
    from opentelemetry.exporter.otlp.proto.http._log_exporter import OTLPLogExporter
    from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
    from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
    from opentelemetry.sdk.resources import Resource

    logger_provider = LoggerProvider(resource=Resource.create({"service.name": "omlgen-content-api"}))
    logger_provider.add_log_record_processor(
        BatchLogRecordProcessor(
            OTLPLogExporter(
                endpoint=f"{config.POSTHOG_HOST.rstrip('/')}/i/v1/logs",
                headers={"Authorization": f"Bearer {config.POSTHOG_LOGS_TOKEN}"},
            )
        )
    )
    logger.addHandler(LoggingHandler(logger_provider=logger_provider))
    logger.setLevel(logging.INFO)
    logger.propagate = False
    atexit.register(logger_provider.shutdown)
elif config.ENV != "prod":
    missing_variable = "POSTHOG_HOST" if config.POSTHOG_LOGS_TOKEN else "POSTHOG_LOGS_TOKEN"
    logging.getLogger(__name__).warning(
        "%s variable required by PostHog is missing or un-configured, this causes events to be silently missed. "
        "This error stops appearing once %s is configured",
        missing_variable,
        missing_variable,
    )
