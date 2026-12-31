import { getDb } from "./db";
import { dhakaStamp } from "./time";

export function logAudit(actorId: number, action: string, details: string) {
  getDb()
    .prepare("INSERT INTO audit_logs (actor_id, action, details, created_at) VALUES (?, ?, ?, ?)")
    .run(actorId, action, details, dhakaStamp());
}
