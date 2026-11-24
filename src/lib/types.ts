export type Role = "admin" | "peserta";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  created_at: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  description: string | null;
  poster_url: string | null;
  location: string | null;
  starts_at: string;
  ends_at: string;
  quota: number | null;
  registration_open: boolean;
  certificate_template_url: string | null;
  signatory_name: string | null;
  signatory_title: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type RegistrationStatus = "terdaftar" | "ditolak" | "selesai";

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  certificate_name: string;
  phone: string | null;
  institution: string | null;
  status: RegistrationStatus;
  registered_at: string;
  completed_at: string | null;
}

export interface Certificate {
  id: string;
  registration_id: string;
  certificate_number: string;
  verification_token: string;
  pdf_path: string | null;
  issued_at: string;
  revoked_at: string | null;
}

export interface Settings {
  id: number;
  default_template_url: string | null;
  default_signatory_name: string | null;
  default_signatory_title: string | null;
  signature_url: string | null;
  updated_at: string;
}

export type EventPhase = "berlangsung" | "selesai";

export function eventPhase(event: SchoolEvent, now = new Date()): EventPhase {
  return new Date(event.ends_at) < now ? "selesai" : "berlangsung";
}
