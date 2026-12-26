import type { BodyType } from "./constants";

export type User = {
  id: number; kind: "particulier" | "pro"; name: string; company: string | null; email: string; phone: string;
  city: string; about: string | null; created_at: string;
};
export type CarStatus = "active" | "paused" | "sold";
export type Car = {
  id: number; owner_id: number; brand: string; model: string; version: string | null; year: number; km: number; fuel: string;
  gearbox: string; body: BodyType; seats: number; doors: number; power: number | null; color: string; city: string;
  description: string; features: string[]; rent_price: number | null; deposit: number | null; sale_price: number | null;
  status: CarStatus; created_at: string; photos: string[];
  /** Retour prévu si la voiture est en location aujourd'hui, sinon null. */
  until: string | null; rented_until: string | null;
  rating: number | null; reviews: number; owner_name: string; owner_kind: User["kind"];
};
export type RequestStatus = "pending" | "accepted" | "refused" | "cancelled";
export type Req = {
  id: number; token: string; ref: string; car_id: number; type: "rent" | "buy"; user_id: number | null;
  name: string; email: string; phone: string; start_date: string | null; end_date: string | null; visit_date: string | null;
  total: number; status: RequestStatus; created_at: string; client_seen: string; owner_seen: string; returned_on: string | null;
};
export type ReqRow = Req & { car: Car; unread: number };
export type Message = { id: number; request_id: number; sender: "client" | "owner"; body: string; created_at: string };
export type Review = { id: number; author: string; rating: number; comment: string; created_at: string; car_label: string };
export type Result = { error?: string; ok?: string } | void;
