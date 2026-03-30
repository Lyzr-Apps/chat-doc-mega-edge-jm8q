import { initDB, createModel } from 'lyzr-architect';

let _model: any = null;

export default async function getChatSessionModel() {
  if (!_model) {
    await initDB();
    _model = createModel('ChatSession', {
      title: { type: String, default: 'New Chat' },
      messages: {
        type: [
          {
            role: String,
            content: String,
            sources: [String],
            confidence: String,
            timestamp: { type: Date, default: Date.now },
          },
        ],
        default: [],
      },
      summary_requested: { type: Boolean, default: false },
      summary_sent_at: { type: Date },
    });
  }
  return _model;
}
