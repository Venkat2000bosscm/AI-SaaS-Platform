export interface Chat {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  subscription_status: "free" | "pro" | "enterprise";
  stripe_customer_id?: string;
}
