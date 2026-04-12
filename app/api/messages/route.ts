import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'messages.json');

export interface Message {
  id: string;
  from: string;       // sender profile name (lowercase)
  fromEmoji: string;
  to: string;         // 'all' for group, or profile name for DM
  text: string;
  timestamp: string;
}

function readMessages(): Message[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as Message[];
  } catch {
    return [];
  }
}

function writeMessages(messages: Message[]): void {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

export async function GET() {
  const messages = readMessages();
  return NextResponse.json(messages);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { from, fromEmoji, to, text } = body as {
    from: string;
    fromEmoji: string;
    to: string;
    text: string;
  };

  if (!from || !to || !text || typeof text !== 'string' || text.trim().length === 0) {
    return NextResponse.json({ error: 'Invalid message' }, { status: 400 });
  }

  if (text.trim().length > 500) {
    return NextResponse.json({ error: 'Message too long' }, { status: 400 });
  }

  const validRecipients = ['all', 'ayank', 'eeshan', 'arya', 'ayaan'];
  if (!validRecipients.includes(String(to).toLowerCase())) {
    return NextResponse.json({ error: 'Invalid recipient' }, { status: 400 });
  }

  const messages = readMessages();
  const newMessage: Message = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    from: String(from).toLowerCase().slice(0, 20),
    fromEmoji: String(fromEmoji ?? '⭐').slice(0, 4),
    to: String(to).toLowerCase(),
    text: text.trim().slice(0, 500),
    timestamp: new Date().toISOString(),
  };

  messages.push(newMessage);

  // Keep only the last 500 messages
  if (messages.length > 500) {
    messages.splice(0, messages.length - 500);
  }

  writeMessages(messages);
  return NextResponse.json(newMessage, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const body = await req.json();
  const { id } = body as { id: string };

  if (!id) {
    return NextResponse.json({ error: 'Message ID required' }, { status: 400 });
  }

  const messages = readMessages();
  const messageIndex = messages.findIndex(m => m.id === id);

  if (messageIndex === -1) {
    return NextResponse.json({ error: 'Message not found' }, { status: 404 });
  }

  messages.splice(messageIndex, 1);
  writeMessages(messages);

  return NextResponse.json({ success: true, id }, { status: 200 });
}
