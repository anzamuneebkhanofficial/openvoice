ALTER TABLE "Notification"
DROP CONSTRAINT "Notification_actorId_fkey";

ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_actorId_fkey"
FOREIGN KEY ("actorId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Report"
DROP CONSTRAINT "Report_reporterId_fkey";

ALTER TABLE "Report"
ADD CONSTRAINT "Report_reporterId_fkey"
FOREIGN KEY ("reporterId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
