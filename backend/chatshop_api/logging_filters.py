import logging


class IgnoreBrokenPipeFilter(logging.Filter):
    """Filter out noisy client disconnect logs like Broken pipe and Connection reset.

    These are expected when clients (or proxies) close the connection early
    (e.g., due to timeouts or navigation). They shouldn't clutter server logs.
    """

    def filter(self, record: logging.LogRecord) -> bool:
        # If there's exception info, check the exception type
        if record.exc_info:
            exc_type = record.exc_info[0]
            if exc_type in (BrokenPipeError, ConnectionResetError):
                return False

        # Also inspect the message string for devserver log messages
        msg = record.getMessage() if hasattr(record, "getMessage") else str(record.msg)
        lowered = msg.lower()
        if "broken pipe" in lowered or "connection reset by peer" in lowered:
            return False

        return True
