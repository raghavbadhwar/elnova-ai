FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8080 ELNOVA_RECORDS=/data
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 tzdata \
    && rm -rf /var/lib/apt/lists/* && install -d -m 700 -o 10001 -g 10001 /data
COPY deploy-requirements.txt .
RUN pip install --no-cache-dir --only-binary=:all: -r deploy-requirements.txt
COPY site/ site/
COPY runtime/model/ runtime/model/
COPY runtime/web.py runtime/desk.py runtime/leads.py runtime/service.py runtime/hear.py runtime/
USER 10001:10001
EXPOSE 8080
CMD ["sh", "-c", "exec gunicorn --bind 0.0.0.0:${PORT} --workers 1 --threads 4 --timeout 60 --no-control-socket runtime.web:app"]
