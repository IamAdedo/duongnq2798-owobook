import { MessageCircle } from "lucide-react";

/** The second reader's screen: the message the customer will get, sent from the trader's own phone. */
export function Reminder({ name, text, waUrl, hasPhone }: { name: string; text: string; waUrl: string; hasPhone: boolean }) {
  return (
    <div className="draft" data-testid="reminder">
      <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{text}</p>
      <small>Draft for {name}. You read it and press send in WhatsApp; OwoBook sends nothing.</small>
      <div className="draft-acts">
        <a className="btn btn-wa btn-sm" href={waUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden size={16} /> Open in WhatsApp
        </a>
        {!hasPhone && <small style={{ margin: 0 }}>No number saved: WhatsApp will ask who to send it to.</small>}
      </div>
    </div>
  );
}
