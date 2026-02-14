'use client';

import { useState } from 'react';

// Lightweight Rule-Based AI Engine
const generateAIReply = (message: string, customerName: string): string => {
  const msg = message.toLowerCase();
  
  // Pricing inquiries
  if (msg.includes('price') || msg.includes('pricing') || msg.includes('cost') || msg.includes('enterprise')) {
    return `Hi ${customerName}, thank you for your interest in our enterprise plan! Our pricing starts at $99/month for teams of up to 10 users. We also offer custom enterprise solutions. Would you like to schedule a demo to discuss your specific needs?`;
  }
  
  // Trial requests
  if (msg.includes('trial') || msg.includes('free') || msg.includes('demo')) {
    return `Hi ${customerName}, we'd be happy to help you start a free trial! You can sign up directly at our website or I can send you a personalized invitation. The trial includes full access to all features for 14 days. Let me know if you need any assistance!`;
  }
  
  // Integration questions
  if (msg.includes('integration') || msg.includes('salesforce') || msg.includes('hubspot') || msg.includes('connect') || msg.includes('api')) {
    return `Hi ${customerName}, yes we support integrations with major platforms including Salesforce, HubSpot, Zoho, and more! Our REST API is also available for custom integrations. Would you like me to send you our integration documentation?`;
  }
  
  // Feature requests
  if (msg.includes('feature') || msg.includes('add') || msg.includes('instagram') || msg.includes('support')) {
    return `Hi ${customerName}, thank you for the feature suggestion! We've received similar requests for Instagram support. I've added your vote to our feature request list. Our team reviews these monthly. Would you like to be notified when it's released?`;
  }
  
  // Support/hello
  if (msg.includes('help') || msg.includes('support') || msg.includes('question')) {
    return `Hi ${customerName}, thank you for reaching out! I'm here to help. Could you please provide more details about your question so I can assist you better? You can also visit our help center at help.example.com.`;
  }
  
  // Default response
  return `Hi ${customerName}, thank you for your message! I've received your inquiry and our team will get back to you within 24 hours. In the meantime, feel free to check our FAQ section or contact us directly at support@example.com.`;
};

// Lead scoring AI
const scoreLead = (message: string, company: string): { score: number; category: string } => {
  const msg = message.toLowerCase();
  let score = 50;
  
  if (msg.includes('buy') || msg.includes('purchase') || msg.includes('enterprise') || msg.includes('pricing')) score += 30;
  if (msg.includes('trial') || msg.includes('demo') || msg.includes('try')) score += 20;
  if (msg.includes('soon') || msg.includes('asap') || msg.includes('urgent')) score += 15;
  if (msg.includes('compare') || msg.includes('vs') || msg.includes('versus')) score -= 10;
  if (msg.includes('maybe') || msg.includes('later') || msg.includes('sometime')) score -= 15;
  
  const category = score >= 75 ? 'HOT' : score >= 50 ? 'WARM' : 'COLD';
  return { score: Math.min(100, Math.max(0, score)), category };
};

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [showModal, setShowModal] = useState<string | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [generating, setGenerating] = useState(false);
  const [showAIReply, setShowAIReply] = useState(false);
  const [showAddLead, setShowAddLead] = useState(false);
  const [newLead, setNewLead] = useState({ firstName: '', lastName: '', company: '', message: '' });
  
  // AI Settings
  const [aiModel, setAiModel] = useState('gemini');
  const [responseTone, setResponseTone] = useState('Professional');
  const [autoRespond, setAutoRespond] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  const messages = [
    { id: 1, customer: 'John Smith', email: 'john@example.com', subject: 'Product Pricing Inquiry', content: 'Hi, I am interested in your enterprise plan. Can you provide pricing details?', platform: 'facebook', time: '2 hours ago', status: 'unread', priority: 'high' },
    { id: 2, customer: 'Sarah Johnson', email: 'sarah@example.com', subject: 'Integration Question', content: 'Do you support integration with Salesforce?', platform: 'twitter', time: '3 hours ago', status: 'read', priority: 'medium' },
    { id: 3, customer: 'Mike Brown', email: 'mike@example.com', subject: 'Trial Request', content: 'I would like to start a free trial.', platform: 'linkedin', time: '5 hours ago', status: 'replied', priority: 'high' },
    { id: 4, customer: 'Emily Davis', email: 'emily@example.com', subject: 'Feature Request', content: 'It would be great if you could add Instagram support.', platform: 'facebook', time: '1 day ago', status: 'unread', priority: 'low' },
  ];

  const defaultLeads = [
    { id: 1, firstName: 'John', lastName: 'Smith', company: 'Tech Corp', score: 92, category: 'HOT', source: 'Facebook' },
    { id: 2, firstName: 'Sarah', lastName: 'Johnson', company: 'StartupXYZ', score: 78, category: 'WARM', source: 'Twitter' },
    { id: 3, firstName: 'Mike', lastName: 'Brown', company: 'Enterprise Inc', score: 45, category: 'COLD', source: 'LinkedIn' },
  ];

  const [leadsList, setLeadsList] = useState(defaultLeads);

  const handleConnect = () => {
    if (selectedPlatform) {
      alert('Successfully connected to ' + selectedPlatform);
      setShowModal(null);
      setSelectedPlatform('');
    }
  };

  const handleAIReply = () => {
    if (!selectedMessage) return;
    setGenerating(true);
    setShowAIReply(false);
    // Simulate AI processing time
    setTimeout(() => {
      const reply = generateAIReply(selectedMessage.content, selectedMessage.customer.split(' ')[0]);
      setAiReply(reply);
      setGenerating(false);
      setShowAIReply(true);
    }, 800);
  };

  const handleAddLead = () => {
    if (!newLead.firstName || !newLead.company) {
      alert('Please fill in name and company');
      return;
    }
    // Use AI to score the lead
    const { score, category } = scoreLead(newLead.message, newLead.company);
    const lead = {
      id: leadsList.length + 1,
      ...newLead,
      score,
      category,
      source: 'Manual',
    };
    setLeadsList([...leadsList, lead]);
    setNewLead({ firstName: '', lastName: '', company: '', message: '' });
    setShowAddLead(false);
    alert(`Lead added! AI Score: ${score}/100 - Category: ${category}`);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a' }}>
      <header style={{ backgroundColor: '#1e293b', padding: '16px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', margin: 0 }}>AI Agent Hub</h1>
          <nav style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setActiveTab('dashboard')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'dashboard' ? '#3b82f6' : 'transparent', color: activeTab === 'dashboard' ? 'white' : '#94a3b8', fontWeight: '500' }}>Dashboard</button>
            <button onClick={() => setActiveTab('inbox')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'inbox' ? '#3b82f6' : 'transparent', color: activeTab === 'inbox' ? 'white' : '#94a3b8', fontWeight: '500' }}>Inbox</button>
            <button onClick={() => setActiveTab('leads')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'leads' ? '#3b82f6' : 'transparent', color: activeTab === 'leads' ? 'white' : '#94a3b8', fontWeight: '500' }}>Leads</button>
            <button onClick={() => setActiveTab('automation')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'automation' ? '#3b82f6' : 'transparent', color: activeTab === 'automation' ? 'white' : '#94a3b8', fontWeight: '500' }}>Automation</button>
            <button onClick={() => setActiveTab('analytics')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'analytics' ? '#3b82f6' : 'transparent', color: activeTab === 'analytics' ? 'white' : '#94a3b8', fontWeight: '500' }}>Analytics</button>
            <button onClick={() => setActiveTab('settings')} style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'settings' ? '#3b82f6' : 'transparent', color: activeTab === 'settings' ? 'white' : '#94a3b8', fontWeight: '500' }}>Settings</button>
          </nav>
        </div>
      </header>
      
      <main style={{ padding: '24px' }}>
        {activeTab === 'dashboard' && (
          <div style={{ color: 'white' }}>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Dashboard</h2>
            <p style={{ color: '#94a3b8' }}>Welcome to AI Agent Hub</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '20px' }}>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Total Messages</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>1247</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Response Rate</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>95%</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Active Leads</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>342</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Avg Response</p>
                <p style={{ fontSize: '28px', fontWeight: 'bold', margin: 0 }}>4.2s</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={() => setShowModal('social')} style={{ padding: '14px 24px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>+ Connect Social Account</button>
              <button onClick={() => setShowModal('crm')} style={{ padding: '14px 24px', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>+ Set Up CRM Integration</button>
            </div>
          </div>
        )}

        {activeTab === 'inbox' && (
          <div>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Unified Inbox</h2>
            <div style={{ display: 'grid', gridTemplateColumns: selectedMessage ? '1fr 1fr' : '1fr', gap: '20px' }}>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px' }}>
                <h3 style={{ color: 'white', marginBottom: '16px' }}>Messages ({messages.length})</h3>
                {messages.map((msg) => (
                  <div key={msg.id} onClick={() => setSelectedMessage(msg)} style={{ padding: '14px', backgroundColor: selectedMessage?.id === msg.id ? '#334155' : 'transparent', borderRadius: '8px', marginBottom: '8px', cursor: 'pointer' }}>
                    <p style={{ fontWeight: '600', color: 'white', margin: 0 }}>{msg.customer}</p>
                    <p style={{ fontSize: '14px', color: '#94a3b8', marginTop: '4px' }}>{msg.subject}</p>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', backgroundColor: msg.status === 'unread' ? '#3b82f6' : '#334155', color: 'white' }}>{msg.status}</span>
                      <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#1877f2', color: 'white' }}>{msg.platform}</span>
                    </div>
                  </div>
                ))}
              </div>
              {selectedMessage && (
                <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h3 style={{ color: 'white', margin: 0 }}>Message Details</h3>
                    <button onClick={() => setSelectedMessage(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '20px' }}>X</button>
                  </div>
                  <p style={{ fontWeight: '600', color: 'white' }}>{selectedMessage.customer}</p>
                  <p style={{ fontSize: '14px', color: '#94a3b8' }}>{selectedMessage.email}</p>
                  <p style={{ color: 'white', marginTop: '16px' }}>{selectedMessage.content}</p>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button onClick={handleAIReply} disabled={generating} style={{ flex: 1, padding: '12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: generating ? 'not-allowed' : 'pointer', opacity: generating ? 0.7 : 1 }}>{generating ? 'Generating...' : 'AI Reply'}</button>
                    <button style={{ flex: 1, padding: '12px', backgroundColor: 'transparent', color: 'white', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer' }}>Reply</button>
                  </div>
                  {showAIReply && aiReply && (
                    <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#1e3a5f', borderRadius: '8px', borderLeft: '3px solid #10b981' }}>
                      <p style={{ fontSize: '12px', color: '#10b981', marginBottom: '8px', fontWeight: '600' }}>AI Generated Reply:</p>
                      <p style={{ color: 'white', fontSize: '14px', margin: 0, lineHeight: '1.5' }}>{aiReply}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Lead Management</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Hot Leads</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>45</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Warm Leads</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>127</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
                <p style={{ color: '#94a3b8', marginBottom: '8px' }}>Cold Leads</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>170</p>
              </div>
            </div>
            <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px' }}>
              <h3 style={{ color: 'white', marginBottom: '16px' }}>Recent Leads</h3>
              {leadsList.map((lead, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', borderBottom: i < leadsList.length - 1 ? '1px solid #334155' : 'none' }}>
                  <div>
                    <p style={{ fontWeight: '600', color: 'white', margin: 0 }}>{lead.firstName} {lead.lastName}</p>
                    <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0 0' }}>{lead.company} - {lead.source}</p>
                  </div>
                  <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '4px', backgroundColor: lead.category === 'HOT' ? '#ef4444' : lead.category === 'WARM' ? '#f59e0b' : '#3b82f6', color: 'white', fontWeight: '500' }}>{lead.category}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Automation Rules</h2>
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '12px' }}>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #10b981' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Pricing Inquiry Response</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Message contains "price", "cost", "pricing" | Action: Auto-reply with pricing info</p>
              </div>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #10b981' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Support Ticket Creation</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Message contains "help", "support", "issue" | Action: Create support ticket</p>
              </div>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Trial Request Handler</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Message contains "trial", "demo", "free" | Action: Send trial signup link</p>
              </div>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #f59e0b' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Integration Query Handler</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Message contains "integrate", "API", "connect" | Action: Send integration docs</p>
              </div>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Hot Lead Detection</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Lead score greater than 75 | Action: Alert team, create CRM deal</p>
              </div>
              <div style={{ marginBottom: '12px', padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #8b5cf6' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>Feature Request Tracker</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: Message contains "feature", "request", "add" | Action: Log to feature board</p>
              </div>
              <div style={{ padding: '12px', backgroundColor: '#334155', borderRadius: '8px', borderLeft: '3px solid #06b6d4' }}>
                <p style={{ color: 'white', fontWeight: '500', margin: '0 0 8px 0' }}>CRM Auto-Sync</p>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>When: New lead created | Action: Auto-sync to HubSpot/Salesforce</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Analytics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8' }}>Response Time</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>4.2s</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8' }}>Engagement Rate</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>78%</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8' }}>Conversion Rate</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>23%</p>
              </div>
              <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '8px' }}>
                <p style={{ color: '#94a3b8' }}>Satisfaction</p>
                <p style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>94%</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h2 style={{ color: 'white', marginBottom: '20px' }}>Settings</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              {/* AI Configuration */}
              <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ color: 'white', marginBottom: '16px' }}>AI Configuration</h3>
                
                {/* Model Selection */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ color: '#94a3b8', display: 'block', marginBottom: '8px', fontSize: '13px' }}>AI Model</label>
                  <select 
                    value={aiModel} 
                    onChange={(e) => setAiModel(e.target.value)}
                    style={{ width: '100%', padding: '10px', backgroundColor: '#334155', color: 'white', border: '1px solid #475569', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    <option value="gemini">Gemini Pro</option>
                    <option value="gpt4">GPT-4</option>
                    <option value="gpt35">GPT-3.5 Turbo</option>
                    <option value="rule-based">Rule-Based (Local)</option>
                  </select>
                </div>
                
                {/* Response Tone */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ color: '#94a3b8', display: 'block', marginBottom: '8px', fontSize: '13px' }}>Response Tone</label>
                  <select 
                    value={responseTone} 
                    onChange={(e) => setResponseTone(e.target.value)}
                    style={{ width: '100%', padding: '10px', backgroundColor: '#334155', color: 'white', border: '1px solid #475569', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    <option value="Professional">Professional</option>
                    <option value="Friendly">Friendly</option>
                    <option value="Casual">Casual</option>
                    <option value="Formal">Formal</option>
                  </select>
                </div>
                
                {/* Auto-Respond Toggle */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#334155', borderRadius: '8px' }}>
                  <span style={{ color: 'white' }}>Auto-Respond</span>
                  <button 
                    onClick={() => setAutoRespond(!autoRespond)}
                    style={{ 
                      width: '48px', 
                      height: '24px', 
                      borderRadius: '12px', 
                      border: 'none', 
                      backgroundColor: autoRespond ? '#10b981' : '#475569', 
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      borderRadius: '50%', 
                      backgroundColor: 'white',
                      position: 'absolute',
                      top: '2px',
                      left: autoRespond ? '26px' : '2px',
                      transition: 'left 0.2s'
                    }} />
                  </button>
                </div>
              </div>
              
              {/* API Key */}
              <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '12px' }}>
                <h3 style={{ color: 'white', marginBottom: '16px' }}>API Keys</h3>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ color: '#94a3b8', display: 'block', marginBottom: '8px', fontSize: '13px' }}>Gemini API Key</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type={showApiKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter your Gemini API key..."
                      style={{ flex: 1, padding: '10px', backgroundColor: '#334155', color: 'white', border: '1px solid #475569', borderRadius: '6px' }}
                    />
                    <button 
                      onClick={() => setShowApiKey(!showApiKey)}
                      style={{ padding: '10px 12px', backgroundColor: '#475569', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      {showApiKey ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => apiKey && alert('API Key saved!')}
                  style={{ width: '100%', padding: '12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                >
                  Save API Key
                </button>
                <p style={{ color: '#64748b', fontSize: '12px', marginTop: '12px' }}>
                  Get your API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" style={{ color: '#3b82f6' }}>Google AI Studio</a>
                </p>
              </div>
            </div>
            
            {/* Notifications */}
            <div style={{ marginTop: '20px', backgroundColor: '#1e293b', padding: '24px', borderRadius: '12px' }}>
              <h3 style={{ color: 'white', marginBottom: '16px' }}>Notifications</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#334155', borderRadius: '8px' }}>
                  <span style={{ color: '#e2e8f0', fontSize: '14px' }}>Email</span>
                  <span style={{ color: '#10b981', fontSize: '12px' }}>ON</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#334155', borderRadius: '8px' }}>
                  <span style={{ color: '#e2e8f0', fontSize: '14px' }}>New Lead Alerts</span>
                  <span style={{ color: '#10b981', fontSize: '12px' }}>ON</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#334155', borderRadius: '8px' }}>
                  <span style={{ color: '#e2e8f0', fontSize: '14px' }}>Daily Summary</span>
                  <span style={{ color: '#64748b', fontSize: '12px' }}>OFF</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#334155', borderRadius: '8px' }}>
                  <span style={{ color: '#e2e8f0', fontSize: '14px' }}>Weekly Reports</span>
                  <span style={{ color: '#10b981', fontSize: '12px' }}>ON</span>
                </div>
              </div>
            </div>
            
            {/* API Integrations Section */}
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ color: 'white', marginBottom: '16px' }}>API Integrations</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                {/* Social Media */}
                <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px' }}>
                  <h4 style={{ color: 'white', marginBottom: '12px' }}>Social Media APIs</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>Facebook Graph API</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>Twitter API v2</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>LinkedIn API</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                  </div>
                </div>
                
                {/* CRM */}
                <div style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px' }}>
                  <h4 style={{ color: 'white', marginBottom: '12px' }}>CRM APIs</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>HubSpot</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>Salesforce</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', backgroundColor: '#334155', borderRadius: '6px' }}>
                      <span style={{ color: '#e2e8f0' }}>Zoho CRM</span>
                      <span style={{ color: '#10b981', fontSize: '12px' }}>Not Configured</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <p style={{ color: '#94a3b8', marginTop: '16px', fontSize: '13px' }}>
                To configure API integrations, set environment variables in the backend: FACEBOOK_APP_ID, TWITTER_API_KEY, HUBSPOT_API_KEY, etc.
              </p>
            </div>
          </div>
        )}
      </main>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: '#1e293b', padding: '32px', borderRadius: '12px', maxWidth: '500px', width: '90%' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>
              {showModal === 'social' ? 'Connect Social Account' : 'Set Up CRM Integration'}
            </h2>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              {(showModal === 'social' ? ['Facebook', 'Twitter', 'LinkedIn'] : ['Salesforce', 'HubSpot', 'Zoho']).map((platform) => (
                <div key={platform} onClick={() => setSelectedPlatform(platform)} style={{ padding: '16px', border: selectedPlatform === platform ? '2px solid #3b82f6' : '1px solid #334155', borderRadius: '8px', flex: 1, textAlign: 'center', cursor: 'pointer', backgroundColor: selectedPlatform === platform ? '#334155' : 'transparent' }}>
                  <p style={{ fontWeight: '500', color: 'white', margin: 0 }}>{platform}</p>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => { setShowModal(null); setSelectedPlatform(''); }} style={{ padding: '10px 20px', backgroundColor: '#334155', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleConnect} disabled={!selectedPlatform} style={{ padding: '10px 20px', backgroundColor: selectedPlatform ? '#3b82f6' : '#64748b', color: 'white', border: 'none', borderRadius: '6px', cursor: selectedPlatform ? 'pointer' : 'not-allowed' }}>Connect</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
