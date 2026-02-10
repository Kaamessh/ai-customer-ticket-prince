import { useState, useRef, useEffect } from 'react';
import { API_BASE } from '../config';

export default function Chatbot({ onClose }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am TechBot. How can I help you with your laptop issues today?' }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Prepare history for API (excluding the just added message, effectively)
      // or including is fine, the controller handles it.
      // The controller expects: [{"role": "user", "content": "hi"}, ...]
      const history = messages.map(m =>({ role: m.role, content: m.content }));
      
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // We send the NEW message separately as 'message'
        body: JSON.stringify({ message: userMsg.content, history }),
      });

      if (!res.ok) {
          const text = await res.text();
          throw new Error(text || 'Failed to get response');
      }

      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h3>TechBot Support</h3>
        <button onClick={onClose} className="chatbot-close">×</button>
      </div>
      <div className="chatbot-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
        {loading && <div className="message assistant"><div className="message-content">Thinking...</div></div>}
        <div ref={messagesEndRef} />
      </div>
      <form className="chatbot-input-area" onSubmit={handleSubmit}>
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your laptop issue..."
          disabled={loading}
          className="chatbot-input"
        />
        <button type="submit" disabled={loading || !input.trim()} className="chatbot-send">Send</button>
      </form>
    </div>
  );
}
