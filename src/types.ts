export interface Product {
  id: string;
  name: string;
  price: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export interface BusinessConfig {
  id: string;
  name: string;
  type: string;
  location: string;
  products: Product[];
  hours: string;
  delivery: string;
  faqs: FAQ[];
}

export interface Message {
  id: string;
  sender: 'customer' | 'assistant';
  text: string;
  timestamp: string;
  language?: string;
}

export interface ChatSession {
  id: string;
  customerName: string;
  businessId: string;
  messages: Message[];
  lastUpdated: string;
  status: 'pending_followup' | 'resolved';
}
