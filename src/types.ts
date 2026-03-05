export interface User {
  id: number;
  username: string;
  email: string;
  role: 'student' | 'admin';
  university?: string;
  course?: string;
  year?: number;
  semester?: number;
  reputation: number;
  wallet?: Wallet;
}

export interface Wallet {
  balance: number;
  total_earned: number;
}

export interface Material {
  id: number;
  uploader_id: number;
  uploader_name: string;
  title: string;
  university: string;
  course: string;
  unit_name: string;
  year: number;
  semester: number;
  lecturer?: string;
  doc_type: string;
  file_path: string;
  status: 'pending' | 'approved' | 'rejected';
  price: number;
  downloads_count: number;
  created_at: string;
}

export interface Request {
  id: number;
  user_id: number;
  username: string;
  title: string;
  university: string;
  course: string;
  reward: number;
  status: 'open' | 'fulfilled';
  created_at: string;
}

export interface Notification {
  id: number;
  message: string;
  is_read: number;
  created_at: string;
}
