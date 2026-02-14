# AI-Powered Social Media Management Platform

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENT LAYER (Next.js)                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │Dashboard │  │ Inbox    │  │ Leads    │  │Automation│  │Settings  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          API GATEWAY (FastAPI)                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ /auth        │  │ /messages    │  │ /leads       │  │ /analytics  │    │
│  │ /platforms   │  │ /inbox       │  │ /crm         │  │ /webhooks   │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        ▼                           ▼                           ▼
┌───────────────┐          ┌───────────────┐          ┌───────────────┐
│  SOCIAL       │          │  AI           │          │  CRM          │
│  INGESTION    │          │  ORCHESTRATOR │          │  SYNC         │
│  SERVICE      │          │  SERVICE      │          │  SERVICE      │
├───────────────┤          ├───────────────┤          ├───────────────┤
│ • Facebook    │          │ • Intent      │          │ • Salesforce  │
│ • Twitter     │          │   Detection  │          │ • HubSpot     │
│ • LinkedIn    │          │ • Sentiment   │          │ • Zoho        │
│ • Instagram   │          │   Analysis    │          │ • Custom      │
│ • Webhooks    │          │ • Reply Gen   │          │   Webhooks    │
│ • Rate Limits │          │ • Lead Score  │          │ • Bidirectional│
└───────────────┘          └───────────────┘          └───────────────┘
        │                           │                           │
        └───────────────────────────┼───────────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │ PostgreSQL   │  │ Redis        │  │ Kafka        │                   │
│  │ (Primary DB) │  │ (Cache/Sess) │  │ (Events)     │                   │
│  └──────────────┘  └──────────────┘  └──────────────┘                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Social Media Integration Layer

#### Supported Platforms
| Platform | Protocol | Authentication | Data Available |
|----------|----------|----------------|-----------------|
| Facebook | Graph API v18.0 | OAuth 2.0 | Messages, Comments, Posts |
| Instagram | Graph API | OAuth 2.0 + Instagram Basic | DMs, Comments, Story Replies |
| Twitter/X | API v2 | OAuth 2.0 + Bearer | Tweets, DMs, Mentions |
| LinkedIn | Marketing API | OAuth 2.0 | Messages, Company Updates |

#### Integration Flow
```
User Authorizes → OAuth Token Exchange → Webhook Registration
       │                                              │
       ▼                                              ▼
Save Refresh Token                              Receive Events
       │                                              │
       ▼                                              ▼
Store Encrypted                              Process in Real-time
                                              (Kafka → Consumers)
```

#### Key Features
- **Rate Limiting**: Respect API limits per platform
- **Retry Logic**: Exponential backoff for failed requests
- **Delta Sync**: Only fetch new data since last sync
- **Webhook Validation**: Verify incoming requests

---

### 2. AI Orchestrator Service

#### AI Capabilities
| Function | Model | Purpose |
|----------|-------|---------|
| Intent Detection | BERT/T5 | Classify user message intent |
| Sentiment Analysis | RoBERTa | Detect positive/negative/neutral |
| Reply Generation | GPT-4 / Gemini | Generate contextual responses |
| Lead Scoring | XGBoost | Predict conversion probability |
| Summarization | BART | Condense long conversations |

#### Processing Pipeline
```
Incoming Message
       │
       ▼
┌──────────────────┐
│  Message Normalizer│  → Remove noise, standardize format
└──────────────────┘
       │
       ▼
┌──────────────────┐
│  Intent Classifier │  → Pricing, Support, Sales, Feedback
└──────────────────┘
       │
       ▼
┌──────────────────┐
│  Sentiment Analyzer│  → positive/negative/neutral
└──────────────────┘
       │
       ▼
┌──────────────────┐
│  Lead Scorer      │  → HOT (75+), WARM (50-74), COLD (<50)
└──────────────────┘
       │
       ▼
┌──────────────────┐
│  Reply Generator │  → Context-aware AI response
└──────────────────┘
       │
       ▼
   Human Review (if needed)
       │
       ▼
   Send Reply
```

---

### 3. CRM Sync Service

#### Supported CRMs
| CRM | API Type | Objects Synced |
|-----|----------|-----------------|
| Salesforce | REST API | Leads, Contacts, Opportunities |
| HubSpot | REST API | Contacts, Companies, Deals |
| Zoho | REST API | Leads, Accounts, Potentials |
| Custom | Webhook | Any JSON data |

#### Sync Strategies
1. **Real-time**: Push immediately after human approval
2. **Batch**: Hourly/daily sync for bulk operations
3. **Bidirectional**: Pull CRM updates back to platform

#### Data Mapping
```
Platform Field          →  CRM Field
─────────────────────────────────────
customer_name           →  FirstName, LastName
customer_email          →  Email
message_content         →  Description
lead_score             →  LeadScore, Rating
message_platform       →  Source
conversation_id         →  ExternalId
```

---

## Data Models

### Message
```typescript
interface Message {
  id: string;
  platform: 'facebook' | 'twitter' | 'linkedin' | 'instagram';
  platform_message_id: string;
  customer: {
    id: string;
    name: string;
    email?: string;
    avatar?: string;
  };
  content: string;
  timestamp: Date;
  status: 'unread' | 'read' | 'replied' | 'archived';
  sentiment: 'positive' | 'negative' | 'neutral';
  intent: string;
  ai_response?: string;
  human_reviewed: boolean;
  sent_to_crm: boolean;
}
```

### Lead
```typescript
interface Lead {
  id: string;
  source: string;
  customer: {
    first_name: string;
    last_name: string;
    email: string;
    company?: string;
    phone?: string;
  };
  score: number;          // 0-100
  category: 'HOT' | 'WARM' | 'COLD';
  tags: string[];
  crm_id?: string;
  last_contacted?: Date;
  created_at: Date;
  updated_at: Date;
}
```

### Automation Rule
```typescript
interface AutomationRule {
  id: string;
  name: string;
  trigger: {
    type: 'message_received' | 'keyword_detected' | 'lead_score_changed';
    conditions: Record<string, any>;
  };
  action: {
    type: 'auto_reply' | 'create_lead' | 'notify_team' | 'sync_crm';
    config: Record<string, any>;
  };
  is_active: boolean;
  priority: number;
}
```

---

## API Endpoints

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/v1/messages | List all messages |
| GET | /api/v1/messages/:id | Get message details |
| POST | /api/v1/messages/:id/reply | Send reply |
| PUT | /api/v1/messages/:id/status | Update status |

### Leads
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/v1/leads | List all leads |
| POST | /api/v1/leads | Create new lead |
| PUT | /api/v1/leads/:id | Update lead |
| DELETE | /api/v1/leads/:id | Delete lead |
| POST | /api/v1/leads/:id/score | Re-score lead |

### Platforms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/v1/platforms | List connected platforms |
| POST | /api/v1/platforms/connect | OAuth flow start |
| POST | /api/v1/platforms/disconnect | Disconnect platform |

### CRM
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/v1/crm | List CRM connections |
| POST | /api/v1/crm/connect | Connect CRM |
| POST | /api/v1/crm/sync/:lead_id | Manual sync |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/ai/reply | Generate AI reply |
| POST | /api/v1/ai/score-lead | Score a lead |
| POST | /api/v1/analyze | Full message analysis |

---

## Security & Compliance

### Authentication
- JWT tokens with short expiry (15 min)
- Refresh tokens for session extension
- Role-based access control (Admin, Agent, Viewer)

### Data Protection
- AES-256 encryption for stored tokens
- HTTPS/TLS in transit
- GDPR compliant data retention
- SOC2 audit logging

### Rate Limiting
| Endpoint | Limit |
|----------|-------|
| /api/v1/messages | 1000/min |
| /api/v1/ai/* | 100/min |
| /api/v1/crm/sync | 50/min |

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        AWS / GCP / Azure                        │
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│  │ Load        │    │ API         │    │ Worker      │        │
│  │ Balancer    │───▶│ Servers     │───▶│ Nodes       │        │
│  │ (ALB)       │    │ (Auto-scaling)    │ (Celery/K8s)│        │
│  └─────────────┘    └─────────────┘    └─────────────┘        │
│         │                  │                   │               │
│         └──────────────────┼───────────────────┘               │
│                            ▼                                    │
│                   ┌─────────────┐                              │
│                   │  PostgreSQL │  (RDS / Cloud SQL)           │
│                   │  Redis      │  (ElastiCache)               │
│                   │  Kafka      │  (MSK / Confluent)           │
│                   └─────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## Getting Started with Real Integration

### Step 1: Create Developer Accounts
1. **Facebook**: developers.facebook.com → Create App → Add Messenger/Instagram
2. **Twitter**: developer.twitter.com → Create Project → Get API Keys
3. **LinkedIn**: developer.linkedin.com → Create App
4. **Salesforce**: developer.salesforce.com → Create Connected App

### Step 2: Configure OAuth Redirects
```
Your App: https://your-domain.com/api/v1/platforms/callback
Facebook: https://developers.facebook.com → OAuth redirect URIs
Twitter:  https://developer.twitter.com → OAuth 2.0 Redirect URI
```

### Step 3: Set Environment Variables
```env
# Social Media
FACEBOOK_APP_ID=xxx
FACEBOOK_APP_SECRET=xxx
TWITTER_CLIENT_ID=xxx
TWITTER_CLIENT_SECRET=xxx
LINKEDIN_CLIENT_ID=xxx
LINKEDIN_CLIENT_SECRET=xxx

# CRM
SALESFORCE_CLIENT_ID=xxx
SALESFORCE_CLIENT_SECRET=xxx
HUBSPOT_API_KEY=xxx

# AI
OPENAI_API_KEY=sk-xxx
GEMINI_API_KEY=xxx

# Database
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
KAFKA_BROKERS=xxx
```

### Step 4: Deploy & Monitor
- Set up health checks
- Configure alerts for rate limits
- Monitor webhook deliveries

---

## Summary

This architecture provides:
- **Scalability**: Microservices with event-driven design
- **Reliability**: Kafka for async processing, retry logic
- **Security**: OAuth2, encryption, audit logging
- **Flexibility**: Easy to add new platforms
- **AI-Powered**: Automated replies and lead scoring
- **CRM Integration**: Bidirectional sync with major CRMs
