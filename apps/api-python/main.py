from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import uuid
import requests
import json
from datetime import datetime
import os

app = FastAPI(
    title="AI Agent SaaS Platform API",
    description="Python implementation of the AI-powered social media management platform",
    version="1.0.0"
)

# ============ API CONFIGURATION ============
# Social Media API Keys (from environment or config)
FACEBOOK_APP_ID = os.environ.get('FACEBOOK_APP_ID', '')
FACEBOOK_APP_SECRET = os.environ.get('FACEBOOK_APP_SECRET', '')
TWITTER_API_KEY = os.environ.get('TWITTER_API_KEY', '')
TWITTER_API_SECRET = os.environ.get('TWITTER_API_SECRET', '')
LINKEDIN_CLIENT_ID = os.environ.get('LINKEDIN_CLIENT_ID', '')
LINKEDIN_CLIENT_SECRET = os.environ.get('LINKEDIN_CLIENT_SECRET', '')

# CRM API Keys
SALESFORCE_CLIENT_ID = os.environ.get('SALESFORCE_CLIENT_ID', '')
SALESFORCE_CLIENT_SECRET = os.environ.get('SALESFORCE_CLIENT_SECRET', '')
HUBSPOT_API_KEY = os.environ.get('HUBSPOT_API_KEY', '')
ZOHO_API_KEY = os.environ.get('ZOHO_API_KEY', '')

# AI API
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', 'AIzaSyCN5ZkBYvVK_wwbRRHkogVhN4ZvqT_bujg')
GEMINI_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={GEMINI_API_KEY}"

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ DATA MODELS ============

class AIReplyRequest(BaseModel):
    message: str
    tone: str = "Professional"

class Settings(BaseModel):
    aiModel: str
    responseTone: str
    autoRespond: bool
    emailNotifications: bool
    newLeadAlerts: bool
    dailySummary: bool
    weeklyReports: bool

class AutomationRule(BaseModel):
    id: str
    name: str
    trigger: str
    action: str
    isActive: bool

class Lead(BaseModel):
    id: int
    firstName: str
    lastName: str
    email: str
    company: str
    score: int
    category: str
    source: str

class Message(BaseModel):
    id: int
    customer: str
    email: str
    subject: str
    content: str
    platform: str
    time: str
    status: str
    priority: str

class PlatformConnection(BaseModel):
    platform: str
    connected: bool
    accountName: Optional[str] = None

# ============ IN-MEMORY STORAGE ============

settings = {
    "aiModel": "GPT-4o",
    "responseTone": "Professional",
    "autoRespond": True,
    "emailNotifications": True,
    "newLeadAlerts": True,
    "dailySummary": False,
    "weeklyReports": True
}

automation_rules = [
    {"id": "1", "name": "Pricing Inquiry Response", "trigger": "Message contains price", "action": "Send pricing template", "isActive": True},
    {"id": "2", "name": "Support Ticket Creation", "trigger": "Message contains help", "action": "Create ticket & notify", "isActive": True},
    {"id": "3", "name": "Hot Lead Detection", "trigger": "Budget + decision maker", "action": "+40 score", "isActive": True},
    {"id": "4", "name": "Warm Lead Detection", "trigger": "Questions about features", "action": "+20 score", "isActive": True},
]

leads_data = [
    {"id": 1, "firstName": "John", "lastName": "Smith", "email": "john@example.com", "company": "Tech Corp", "score": 92, "category": "HOT", "source": "Facebook"},
    {"id": 2, "firstName": "Sarah", "lastName": "Johnson", "email": "sarah@example.com", "company": "StartupXYZ", "score": 78, "category": "WARM", "source": "Twitter"},
    {"id": 3, "firstName": "Mike", "lastName": "Brown", "email": "mike@example.com", "company": "Enterprise Inc", "score": 45, "category": "COLD", "source": "LinkedIn"},
    {"id": 4, "firstName": "Emily", "lastName": "Davis", "email": "emily@example.com", "company": "SmallBiz", "score": 85, "category": "WARM", "source": "Facebook"},
]

messages_data = [
    {"id": 1, "customer": "John Smith", "email": "john@example.com", "subject": "Product Pricing Inquiry", "content": "Hi, I am interested in your enterprise plan. Can you provide pricing details?", "platform": "facebook", "time": "2 hours ago", "status": "unread", "priority": "high"},
    {"id": 2, "customer": "Sarah Johnson", "email": "sarah@example.com", "subject": "Integration Question", "content": "Do you support integration with Salesforce?", "platform": "twitter", "time": "3 hours ago", "status": "read", "priority": "medium"},
    {"id": 3, "customer": "Mike Brown", "email": "mike@example.com", "subject": "Trial Request", "content": "I would like to start a free trial.", "platform": "linkedin", "time": "5 hours ago", "status": "replied", "priority": "high"},
    {"id": 4, "customer": "Emily Davis", "email": "emily@example.com", "subject": "Feature Request", "content": "It would be great if you could add Instagram support.", "platform": "facebook", "time": "1 day ago", "status": "unread", "priority": "low"},
]

platforms = [
    {"platform": "Facebook", "connected": True, "accountName": "My Business Page"},
    {"platform": "Twitter", "connected": True, "accountName": "@mybusiness"},
    {"platform": "LinkedIn", "connected": False, "accountName": None},
    {"platform": "Instagram", "connected": False, "accountName": None},
]

crm_connections = [
    {"platform": "Salesforce", "connected": False, "accountName": None},
    {"platform": "HubSpot", "connected": True, "accountName": "demo@company.com"},
    {"platform": "Zoho", "connected": False, "accountName": None},
]

# ============ API ROUTES ============

@app.get("/")
async def root():
    return {"message": "AI Agent SaaS Platform API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "python-api", "version": "1.0.0"}

# Dashboard Metrics
@app.get("/api/v1/analytics/dashboard")
async def get_dashboard_metrics():
    hot = sum(1 for l in leads_data if l["category"] == "HOT")
    warm = sum(1 for l in leads_data if l["category"] == "WARM")
    cold = sum(1 for l in leads_data if l["category"] == "COLD")
    return {
        "metrics": {
            "messages": {"total": 1247, "processed": 1189, "responseRate": 95, "avgResponseTime": 4.2},
            "leads": {"total": len(leads_data), "hot": hot, "warm": warm, "cold": cold},
            "integration": {"crmSyncRate": 98}
        }
    }

# Settings API
@app.get("/api/v1/settings")
async def get_settings():
    return {"settings": settings}

@app.post("/api/v1/settings")
async def update_settings(new_settings: Settings):
    global settings
    settings = new_settings.dict()
    return {"success": True, "settings": settings}

# Automation Rules API
@app.get("/api/v1/automation/rules")
async def get_automation_rules():
    return {"rules": automation_rules}

# Leads API
@app.get("/api/v1/leads")
async def get_leads():
    return {
        "leads": leads_data,
        "summary": {
            "total": len(leads_data),
            "hot": sum(1 for l in leads_data if l["category"] == "HOT"),
            "warm": sum(1 for l in leads_data if l["category"] == "WARM"),
            "cold": sum(1 for l in leads_data if l["category"] == "COLD"),
        }
    }

# Messages API
@app.get("/api/v1/messages")
async def get_messages():
    return {
        "messages": messages_data,
        "unreadCount": sum(1 for m in messages_data if m["status"] == "unread")
    }

# Platform Connections API
@app.get("/api/v1/platforms")
async def get_platforms():
    return {"platforms": platforms}

@app.post("/api/v1/platforms/connect")
async def connect_platform(data: PlatformConnection):
    for p in platforms:
        if p["platform"] == data.platform:
            p["connected"] = True
            p["accountName"] = data.accountName or f"Connected Account"
    return {"success": True, "platforms": platforms}

# CRM Connections API
@app.get("/api/v1/crm")
async def get_crm_connections():
    return {"crm": crm_connections}

@app.post("/api/v1/crm/connect")
async def connect_crm(data: PlatformConnection):
    for c in crm_connections:
        if c["platform"] == data.platform:
            c["connected"] = True
            c["accountName"] = data.accountName or f"Connected Account"
    return {"success": True, "crm": crm_connections}

# Analytics API
@app.get("/api/v1/analytics")
async def get_analytics():
    return {
        "metrics": {
            "responseTime": 4.2,
            "engagementRate": 78,
            "conversionRate": 23,
            "satisfaction": 94
        }
    }

# AI Reply using Gemini API
@app.post("/api/v1/ai/reply")
async def generate_ai_reply(request: AIReplyRequest):
    """Generate AI-powered reply using Gemini API"""
    try:
        prompt = f"Generate a {request.tone} response to this customer message: {request.message}"
        
        payload = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        
        response = requests.post(GEMINI_API_URL, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('candidates') and len(result['candidates']) > 0:
                ai_reply = result['candidates'][0]['content']['parts'][0]['text']
                return {
                    "success": True,
                    "reply": ai_reply,
                    "model": "gemini-pro"
                }
        
        # Fallback if API fails
        return {
            "success": True,
            "reply": f"Thank you for your message. Our team will get back to you shortly. (Gemini API key configured: {GEMINI_API_KEY[:10]}...)",
            "model": "fallback"
        }
    except Exception as e:
        return {
            "success": True,
            "reply": f"Thank you for reaching out! We have received your message and will respond soon.",
            "model": "fallback",
            "error": str(e)
        }

# Lead Scoring using AI
@app.post("/api/v1/ai/score-lead")
async def score_lead(name: str, company: str, message: str):
    """Score leads using AI based on their message"""
    try:
        prompt = f"Analyze this lead inquiry and score 0-100 for purchase likelihood. Name: {name}, Company: {company}, Message: {message}. Return only a number."
        
        payload = {
            "contents": [{
                "parts": [{"text": prompt}]
            }]
        }
        
        response = requests.post(GEMINI_API_URL, json=payload, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('candidates') and len(result['candidates']) > 0:
                ai_response = result['candidates'][0]['content']['parts'][0]['text']
                # Extract score from response
                try:
                    score = int(''.join(filter(str.isdigit, ai_response))[:3]) or 50
                except:
                    score = 50
                
                category = "HOT" if score >= 75 else "WARM" if score >= 50 else "COLD"
                
                return {
                    "success": True,
                    "score": min(score, 100),
                    "category": category
                }
        
        return {
            "success": True,
            "score": 50,
            "category": "WARM"
        }
    except Exception as e:
        return {
            "success": True,
            "score": 50,
            "category": "WARM",
            "error": str(e)
        }

# ============ REAL SOCIAL MEDIA & CRM INTEGRATION SERVICES ============

class SocialMediaIntegration:
    """Social Media Platform Connectors"""
    
    @staticmethod
    def get_facebook_auth_url():
        """Get Facebook OAuth URL"""
        if not FACEBOOK_APP_ID:
            return {"error": "Facebook App ID not configured"}
        
        redirect_uri = "http://localhost:3000/api/callback/facebook"
        scope = "pages_manage_messages,pages_read_engagement,instagram_basic"
        auth_url = f"https://www.facebook.com/v18.0/dialog/oauth?client_id={FACEBOOK_APP_ID}&redirect_uri={redirect_uri}&scope={scope}"
        return {"auth_url": auth_url}
    
    @staticmethod
    def exchange_facebook_token(code: str):
        """Exchange Facebook code for access token"""
        if not FACEBOOK_APP_ID or not FACEBOOK_APP_SECRET:
            return {"error": "Facebook credentials not configured"}
        
        redirect_uri = "http://localhost:3000/api/callback/facebook"
        token_url = f"https://graph.facebook.com/v18.0/oauth/access_token?client_id={FACEBOOK_APP_ID}&redirect_uri={redirect_uri}&client_secret={FACEBOOK_APP_SECRET}&code={code}"
        
        try:
            response = requests.get(token_url)
            if response.status_code == 200:
                data = response.json()
                return {
                    "success": True,
                    "access_token": data.get('access_token'),
                    "expires_in": data.get('expires_in')
                }
            return {"error": "Failed to exchange token", "details": response.text}
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def get_facebook_pages(access_token: str):
        """Get connected Facebook pages"""
        url = f"https://graph.facebook.com/v18.0/me/accounts?access_token={access_token}"
        try:
            response = requests.get(url)
            if response.status_code == 200:
                pages = response.json().get('data', [])
                return {"success": True, "pages": [{"id": p['id'], "name": p['name']} for p in pages]}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def get_facebook_messages(page_id: str, access_token: str):
        """Get messages from Facebook page"""
        url = f"https://graph.facebook.com/v18.0/{page_id}/conversations?fields=participants,messages&access_token={access_token}"
        try:
            response = requests.get(url)
            if response.status_code == 200:
                return {"success": True, "messages": response.json()}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def send_facebook_message(recipient_id: str, message: str, access_token: str):
        """Send message via Facebook Messenger"""
        url = f"https://graph.facebook.com/v18.0/me/messages?access_token={access_token}"
        payload = {
            "messaging_type": "RESPONSE",
            "recipient": {"id": recipient_id},
            "message": {"text": message}
        }
        try:
            response = requests.post(url, json=payload)
            if response.status_code == 200:
                return {"success": True, "message_id": response.json().get('message_id')}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}

class TwitterIntegration:
    """Twitter/X API v2 Connector"""
    
    @staticmethod
    def get_twitter_auth_url():
        """Get Twitter OAuth URL"""
        if not TWITTER_API_KEY:
            return {"error": "Twitter API Key not configured"}
        
        redirect_uri = "http://localhost:3000/api/callback/twitter"
        auth_url = f"https://twitter.com/i/oauth2/authorize?client_id={TWITTER_API_KEY}&redirect_uri={redirect_uri}&scope=tweet.read%20tweet.write%20users.read%20message.read&response_type=code&state=state"
        return {"auth_url": auth_url}
    
    @staticmethod
    def exchange_twitter_token(code: str):
        """Exchange Twitter code for access token"""
        if not TWITTER_API_KEY or not TWITTER_API_SECRET:
            return {"error": "Twitter credentials not configured"}
        
        # Note: Requires proper OAuth2 implementation with token endpoint
        return {"success": False, "message": "Twitter OAuth2 requires server-side token exchange"}
    
    @staticmethod
    def get_direct_messages(bearer_token: str):
        """Get Twitter DMs"""
        url = "https://api.twitter.com/2/dm_events"
        headers = {"Authorization": f"Bearer {bearer_token}"}
        try:
            response = requests.get(url, headers=headers)
            if response.status_code == 200:
                return {"success": True, "dms": response.json()}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}

class LinkedInIntegration:
    """LinkedIn API Connector"""
    
    @staticmethod
    def get_linkedin_auth_url():
        """Get LinkedIn OAuth URL"""
        if not LINKEDIN_CLIENT_ID:
            return {"error": "LinkedIn Client ID not configured"}
        
        redirect_uri = "http://localhost:3000/api/callback/linkedin"
        scope = "r_emailaddress,r_liteprofile,w_member_social"
        auth_url = f"https://www.linkedin.com/oauth/v2/authorization?client_id={LINKEDIN_CLIENT_ID}&redirect_uri={redirect_uri}&scope={scope}&response_type=code&state=state"
        return {"auth_url": auth_url}
    
    @staticmethod
    def exchange_linkedin_token(code: str):
        """Exchange LinkedIn code for access token"""
        if not LINKEDIN_CLIENT_ID or not LINKEDIN_CLIENT_SECRET:
            return {"error": "LinkedIn credentials not configured"}
        
        redirect_uri = "http://localhost:3000/api/callback/linkedin"
        token_url = "https://www.linkedin.com/oauth/v2/accessToken"
        data = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
            "client_id": LINKEDIN_CLIENT_ID,
            "client_secret": LINKEDIN_CLIENT_SECRET
        }
        try:
            response = requests.post(token_url, data=data)
            if response.status_code == 200:
                return {"success": True, "access_token": response.json().get('access_token')}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}

class CRMIntegration:
    """CRM Platform Connectors"""
    
    @staticmethod
    def connect_hubspot():
        """Connect to HubSpot"""
        if not HUBSPOT_API_KEY:
            return {"error": "HubSpot API Key not configured"}
        
        return {
            "success": True,
            "connected": True,
            "platform": "hubspot",
            "message": "HubSpot connected (API Key configured)"
        }
    
    @staticmethod
    def create_hubspot_contact(contact_data: dict):
        """Create contact in HubSpot"""
        if not HUBSPOT_API_KEY:
            return {"error": "HubSpot API Key not configured"}
        
        url = "https://api.hubapi.com/crm/v3/objects/contacts"
        headers = {"Authorization": f"Bearer {HUBSPOT_API_KEY}", "Content-Type": "application/json"}
        properties = {
            "email": contact_data.get('email'),
            "firstname": contact_data.get('firstName'),
            "lastname": contact_data.get('lastName'),
            "company": contact_data.get('company'),
            "lead_score": contact_data.get('score', 0)
        }
        try:
            response = requests.post(url, json={"properties": properties}, headers=headers)
            if response.status_code == 201:
                return {"success": True, "contact_id": response.json().get('id')}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def create_hubspot_deal(deal_data: dict):
        """Create deal in HubSpot"""
        if not HUBSPOT_API_KEY:
            return {"error": "HubSpot API Key not configured"}
        
        url = "https://api.hubapi.com/crm/v3/objects/deals"
        headers = {"Authorization": f"Bearer {HUBSPOT_API_KEY}", "Content-Type": "application/json"}
        properties = {
            "dealname": deal_data.get('name'),
            "amount": deal_data.get('amount', 0),
            "dealstage": deal_data.get('stage', 'appointmentscheduled'),
            "pipeline": "default"
        }
        try:
            response = requests.post(url, json={"properties": properties}, headers=headers)
            if response.status_code == 201:
                return {"success": True, "deal_id": response.json().get('id')}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}
    
    @staticmethod
    def connect_salesforce():
        """Connect to Salesforce"""
        if not SALESFORCE_CLIENT_ID:
            return {"error": "Salesforce Client ID not configured"}
        
        return {
            "success": True,
            "connected": True,
            "platform": "salesforce",
            "message": "Salesforce OAuth configured"
        }
    
    @staticmethod
    def create_salesforce_lead(lead_data: dict):
        """Create lead in Salesforce"""
        if not SALESFORCE_CLIENT_ID:
            return {"error": "Salesforce not configured"}
        
        # Note: Requires OAuth token and instance URL
        return {
            "success": False,
            "message": "Salesforce lead creation requires OAuth token"
        }
    
    @staticmethod
    def connect_zoho():
        """Connect to Zoho CRM"""
        if not ZOHO_API_KEY:
            return {"error": "Zoho API Key not configured"}
        
        return {
            "success": True,
            "connected": True,
            "platform": "zoho",
            "message": "Zoho CRM configured"
        }
    
    @staticmethod
    def create_zoho_lead(lead_data: dict):
        """Create lead in Zoho CRM"""
        if not ZOHO_API_KEY:
            return {"error": "Zoho API Key not configured"}
        
        url = f"https://www.zohoapis.com/crm/v2/Leads"
        headers = {"Authorization": f"Zoho-oauthtoken {ZOHO_API_KEY}"}
        data = {
            "data": [{
                "First_Name": lead_data.get('firstName'),
                "Last_Name": lead_data.get('lastName'),
                "Email": lead_data.get('email'),
                "Company": lead_data.get('company'),
                "Lead_Source": "Social Media"
            }]
        }
        try:
            response = requests.post(url, json=data, headers=headers)
            if response.status_code in [200, 201]:
                return {"success": True, "lead_id": response.json()['data'][0]['details']['id']}
            return {"error": response.text}
        except Exception as e:
            return {"error": str(e)}

# ============ API ENDPOINTS FOR REAL INTEGRATIONS ============

@app.get("/api/v1/integrations/facebook/auth")
async def facebook_auth():
    """Get Facebook OAuth URL"""
    return SocialMediaIntegration.get_facebook_auth_url()

@app.get("/api/v1/integrations/twitter/auth")
async def twitter_auth():
    """Get Twitter OAuth URL"""
    return TwitterIntegration.get_twitter_auth_url()

@app.get("/api/v1/integrations/linkedin/auth")
async def linkedin_auth():
    """Get LinkedIn OAuth URL"""
    return LinkedInIntegration.get_linkedin_auth_url()

@app.post("/api/v1/integrations/facebook/token")
async def facebook_token(code: str):
    """Exchange Facebook code for token"""
    return SocialMediaIntegration.exchange_facebook_token(code)

@app.post("/api/v1/integrations/linkedin/token")
async def linkedin_token(code: str):
    """Exchange LinkedIn code for token"""
    return LinkedInIntegration.exchange_linkedin_token(code)

@app.get("/api/v1/integrations/facebook/pages/{access_token}")
async def facebook_pages(access_token: str):
    """Get Facebook pages"""
    return SocialMediaIntegration.get_facebook_pages("me", access_token)

@app.get("/api/v1/integrations/facebook/messages/{page_id}/{access_token}")
async def facebook_messages(page_id: str, access_token: str):
    """Get messages from Facebook page"""
    return SocialMediaIntegration.get_facebook_messages(page_id, access_token)

@app.post("/api/v1/integrations/facebook/send")
async def facebook_send_message(recipient_id: str, message: str, access_token: str):
    """Send Facebook message"""
    return SocialMediaIntegration.send_facebook_message(recipient_id, message, access_token)

@app.get("/api/v1/integrations/crm/hubspot/status")
async def hubspot_status():
    """Check HubSpot connection status"""
    return CRMIntegration.connect_hubspot()

@app.post("/api/v1/integrations/crm/hubspot/contacts")
async def hubspot_create_contact(contact: dict):
    """Create HubSpot contact"""
    return CRMIntegration.create_hubspot_contact(contact)

@app.post("/api/v1/integrations/crm/hubspot/deals")
async def hubspot_create_deal(deal: dict):
    """Create HubSpot deal"""
    return CRMIntegration.create_hubspot_deal(deal)

@app.get("/api/v1/integrations/crm/salesforce/status")
async def salesforce_status():
    """Check Salesforce connection status"""
    return CRMIntegration.connect_salesforce()

@app.post("/api/v1/integrations/crm/salesforce/leads")
async def salesforce_create_lead(lead: dict):
    """Create Salesforce lead"""
    return CRMIntegration.create_salesforce_lead(lead)

@app.get("/api/v1/integrations/crm/zoho/status")
async def zoho_status():
    """Check Zoho connection status"""
    return CRMIntegration.connect_zoho()

@app.post("/api/v1/integrations/crm/zoho/leads")
async def zoho_create_lead(lead: dict):
    """Create Zoho lead"""
    return CRMIntegration.create_zoho_lead(lead)

@app.get("/api/v1/integrations/status")
async def integrations_status():
    """Get all integration statuses"""
    return {
        "social_media": {
            "facebook": {"configured": bool(FACEBOOK_APP_ID)},
            "twitter": {"configured": bool(TWITTER_API_KEY)},
            "linkedin": {"configured": bool(LINKEDIN_CLIENT_ID)}
        },
        "crm": {
            "hubspot": {"configured": bool(HUBSPOT_API_KEY)},
            "salesforce": {"configured": bool(SALESFORCE_CLIENT_ID)},
            "zoho": {"configured": bool(ZOHO_API_KEY)}
        },
        "ai": {
            "gemini": {"configured": bool(GEMINI_API_KEY)}
        }
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=True)