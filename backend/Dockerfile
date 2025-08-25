FROM python:3.11-slim

WORKDIR /app

COPY backend /app

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir fastapi==0.112.2 uvicorn[standard]==0.30.5 \
       pydantic==2.7.4 python-jose[cryptography]==3.3.0 passlib[bcrypt]==1.7.4 \
       httpx==0.27.0 langgraph==0.2.28 google-generativeai==0.7.2 requests==2.32.3 \
       python-dotenv==1.0.1

EXPOSE 8000

CMD ["python", "uvicorn_app.py"]


