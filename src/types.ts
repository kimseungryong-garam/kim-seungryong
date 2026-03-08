export interface Audit {
  id: number;
  title: string;
  category: string;
  status: 'Completed' | 'Pending' | 'In Progress';
  score: number;
  created_at: string;
}

export interface Risk {
  id: number;
  hazard: string;
  location: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  likelihood: 'Rare' | 'Possible' | 'Likely' | 'Frequent';
  mitigation: string;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
