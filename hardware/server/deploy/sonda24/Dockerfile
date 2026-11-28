FROM python:3.11-slim-bookworm  # Debian 12: supported by Playwright --with-deps
RUN pip install --no-cache-dir playwright==1.49.1 \
 && playwright install --with-deps chromium \
 && rm -rf /var/lib/apt/lists/*
COPY runner.py /runner.py
CMD ["python", "-u", "/runner.py"]
