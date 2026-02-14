# 🤖 AI Agent SaaS Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi" alt="FastAPI">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python" alt="Python">
  <img src="https://img.shields.io/badge/AI-Gemini_Pro-4285F4?style=for-the-badge&logo=google" alt="Gemini">
</p>

A powerful web-based platform that enables companies to connect social media pages, receive AI-powered automated replies, auto-tag leads, and sync data with CRM systems.

---

## ✨ Features

### 📬 Unified Inbox
- Manage messages from **Facebook**, **Twitter**, **LinkedIn** in one place
- Real-time message synchronization
- Priority tagging and status tracking

### 🤖 AI-Powered Replies
- **Contextual response generation** using AI
- Multiple AI models: **Gemini Pro**, **GPT-4**, **GPT-3.5 Turbo**
- Fallback to **Rule-Based** local engine
- Customizable response tones: Professional, Friendly, Casual, Formal

### 🎯 Smart Lead Scoring
- Automatic lead categorization:
  - 🔴 **HOT** (score ≥ 75) - Ready to buy
  - 🟡 **WARM** (score 50-74) - Interested
  - 🔵 **COLD** (score < 50) - Needs nurturing
- ML-powered scoring based on message content

### ⚡ Automation Rules
- **7 built-in automation rules** for common scenarios
- Trigger-based workflows
- Auto-reply, CRM sync, notifications

### 🔗 CRM Integration
- **HubSpot** - Contacts & Deals
- **Salesforce** - Leads & Opportunities
- **Zoho CRM** - Bidirectional sync

### 📊 Analytics Dashboard
- Response time metrics
- Engagement rate tracking
- Conversion rate analysis
- Customer satisfaction scores

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Next.js 14)                         │
│   Dashboard │ Inbox │ Leads │ Automation │ Analytics │ Settings   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      API GATEWAY (FastAPI)                          │
│   Auth │ Messages │ Leads │ AI │ CRM │ Integrations              │
└─────────────────────────────────────────────────────────────────────┘
                    │                   │                   │
                    ▼                   ▼                   ▼
        ┌───────────────────┐  ┌───────────────────┐  ┌──────────────┐
        │  Social Media     │  │   AI Orchestrator │  │  CRM Sync    │
        │  Connectors       │  │   Service         │  │  Service     │
        └───────────────────┘  └───────────────────┘  └──────────────┘
                                                     │
                                                     ▼
                                            ┌─────────────────┐
                                            │  HubSpot        │
                                            │  Salesforce     │
                                            │  Zoho           │
                                            └─────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| Python | 3.10+ |
| npm | 9+ |

### Quick Start

```bash
# 1. Clone the repository
cd d:\assignments\Web-Based SaaS Platform

# 2. Install frontend dependencies
cd apps/web
npm install

# 3. Start frontend (runs on http://localhost:3000)
npm run dev

# 4. In another terminal, start backend
cd apps/api-python
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8001
```

### Access the Platform

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8001 |
| API Docs | http://localhost:8001/docs |

---

## ⚙️ Configuration

### Environment Variables

Create `.env` file in `apps/api-python/`:

```bash
# Social Media APIs
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_secret
TWITTER_API_KEY=your_twitter_api_key
LINKEDIN_CLIENT_ID=your_linkedin_client_id

# CRM APIs
HUBSPOT_API_KEY=your_hubspot_api_key
SALESFORCE_CLIENT_ID=your_salesforce_client_id
ZOHO_API_KEY=your_zoho_api_key

# AI
GEMINI_API_KEY=your_gemini_api_key
```

### Frontend Settings

Navigate to **Settings** tab to configure:

| Setting | Options |
|---------|---------|
| AI Model | Gemini Pro, GPT-4, GPT-3.5, Rule-Based |
| Response Tone | Professional, Friendly, Casual, Formal |
| Auto-Respond | On/Off toggle |

---

## 📡 API Endpoints

### Messages
```
GET  /api/v1/messages          # List all messages
POST /api/v1/ai/reply         # Generate AI reply
```

### Leads
```
GET  /api/v1/leads            # List all leads
POST /api/v1/ai/score-lead    # Score a lead
```

### Integrations
```
GET  /api/v1/integrations/status              # Check API status
POST /api/v1/integrations/crm/hubspot/contacts # Create HubSpot contact
GET  /api/v1/integrations/facebook/auth       # Get Facebook OAuth URL
```

---

## 🔐 Security

- **JWT Authentication** with short-lived tokens
- **OAuth 2.0** for social platform connections
- **TLS 1.3** for data in transit
- **AES-256** encryption for stored data
- **Role-Based Access Control** (Admin, Agent, Viewer)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [DELIVERABLES.md](DELIVERABLES.md) | Technical architecture, AI services, security, failure recovery |
| [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) | Detailed system design |

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling (optional)

### Backend
- **FastAPI** - Python web framework
- **Uvicorn** - ASGI server
- **Pydantic** - Data validation

### AI & ML
- **Google Gemini** - AI response generation
- **OpenAI GPT-4** - Alternative AI model
- **Rule-Based Engine** - Local fallback

### Data (Production)
- **PostgreSQL** - Primary database
- **Redis** - Caching & sessions
- **Kafka** - Event streaming

---

## 📁 Project Structure

```
d:\assignments\Web-Based SaaS Platform\
├── apps/
│   ├── web/                    # Next.js frontend
│   │   └── src/app/
│   │       └── page.tsx        # Main dashboard
│   └── api-python/             # FastAPI backend
│       └── main.py             # API server
├── docker-compose.yml           # Production services
├── README.md                   # This file
├── DELIVERABLES.md            # Technical docs
└── SYSTEM_ARCHITECTURE.md     # Architecture docs
```

---

## 📄 License

MIT License - Feel free to use this project for your own purposes.

---

<p align="center">
  Built with ❤️ using Next.js + FastAPI + AI
</p>
