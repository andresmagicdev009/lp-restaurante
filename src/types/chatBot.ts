export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  options?: string[];
}

export type ReservationStep =
  | 'none'
  | 'ask_locale'
  | 'ask_date'
  | 'ask_time'
  | 'ask_guests'
  | 'ask_name'
  | 'ask_phone'
  | 'confirm';

export interface ReservationData {
  locale?: string;
  date?: string;
  time?: string;
  guests?: string;
  name?: string;
  phone?: string;
}

export type Translator = (key: string, params?: Record<string, string | number>) => string;
