/** Stub chatbot panel shown when "Ask Chatbot anything" is selected. */
export function ChatbotPanel({ query, onClose }: { query: string; onClose: () => void }) {
  return (
    <div className="chatbot-drawer" role="dialog" aria-modal="true" aria-label="Chatbot">
      <div className="chatbot-header">
        <div className="chatbot-heading">
          <span className="chatbot-badge">✦</span>
          <div>
            <div className="chatbot-title">Chatbot</div>
            <div className="chatbot-sub">Practice assistant</div>
          </div>
        </div>
        <button className="icon-btn" aria-label="Close chatbot" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <div className="chatbot-messages">
        {query && <div className="chat-msg chat-msg-user"><div className="chat-bubble">{query}</div></div>}
        <div className="chat-msg chat-msg-bot">
          <div className="chat-avatar">✦</div>
          <div className="chat-bubble chat-bubble-bot">
            <strong>Chatbot not connected</strong>
            <p>This is a demo stub. In a real version, the assistant would help with scheduling, patient lookups, and documentation tasks.</p>
          </div>
        </div>
      </div>
      <div className="chatbot-input-row">
        <input className="chatbot-input" placeholder="Chatbot is not connected" disabled />
        <button className="btn-primary btn-small" disabled>Send</button>
      </div>
    </div>
  );
}

