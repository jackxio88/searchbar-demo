/** Stub chatbot panel shown when "Ask Chatbot anything" is selected. */
import { ModalFrame } from './ModalFrame';

export function ChatbotPanel({ query, onClose }: { query: string; onClose: () => void }) {
  return (
    <ModalFrame title="Chatbot" subtitle="Demo placeholder" onClose={onClose}>
      <div className="chatbot-stub">
        <div className="chatbot-stub-icon">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" />
            <path d="M18.5 14l.9 2.3 2.1.8-2.1.8-.9 2.3-.9-2.3-2.1-.8 2.1-.8.9-2.3Z" />
          </svg>
        </div>
        <h3 className="chatbot-stub-title">Chatbot not connected</h3>
        <p className="chatbot-stub-text">
          This is a demo stub. In a real product, this would open an assistant that can help with scheduling, chart questions, and practice tasks.
        </p>
        {query.trim() && (
          <div className="chatbot-query">
            <div className="chatbot-query-label">You asked</div>
            <div className="chatbot-query-text">“{query}”</div>
          </div>
        )}
        <div className="chatbot-suggestions">
          <span className="suggestion-chip">Summarize today's schedule</span>
          <span className="suggestion-chip">Find a patient chart</span>
          <span className="suggestion-chip">Draft a visit note</span>
        </div>
      </div>
    </ModalFrame>
  );
}
