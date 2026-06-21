export type ApplicationStatus = 
  | 'Applied' 
  | 'Screening' 
  | 'Interview' 
  | 'Test' 
  | 'Offering' 
  | 'Accepted' 
  | 'Rejected' 
  | 'No Response';

export interface Application {
  id: number;
  company_name: string;
  position: string;
  job_category?: string;
  location?: string;
  application_date: string;
  source?: string;
  status: ApplicationStatus;
  notes?: string;
  announcement_link?: string;
  created_at: string;
  updated_at: string;
}

export interface Interview {
  id: number;
  application_id: number;
  interview_date: string;
  interview_time: string;
  interview_type: 'HR Interview' | 'User Interview' | 'Technical Interview' | 'Final Interview';
  interviewer?: string;
  meeting_link?: string;
  result?: string;
  notes?: string;
  created_at: string;
}

export interface Activity {
  id: number;
  application_id: number;
  activity: string;
  created_at: string;
}

export interface DashboardStats {
  total: number;
  active: number;
  interviews: number;
  accepted: number;
  rejected: number;
  no_response: number;
  upcoming_interviews: (Interview & { company_name: string })[];
  recent_activity: (Activity & { company_name: string })[];
}
