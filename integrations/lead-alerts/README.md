# Shield lead alerts

Every booking form and chat booking on shieldelectrical.com goes to a small Google Apps Script web app (`Code.gs`).
It emails a branded "New service request" message to:

ap@, admin@, info@, jasonk@, matthewr@ and spencerr@shieldelectrical.com

Live: the "Shield lead alerts" Apps Script on jasonk@shieldelectrical.com, URL in `src/data/leads.ts`.

## Set up (about 10 minutes, on jasonk@shieldelectrical.com)

1. Go to script.google.com signed in as jasonk@shieldelectrical.com, click **New project**, name it **Shield lead alerts**.
2. Replace the starter code with everything in `Code.gs` and save.
3. Pick **sendTestLead** and press **Run**. Approve the permissions (Advanced, Go to Shield lead alerts, Allow).
4. All six inboxes get "New service request: Test Lead, Troubleshooting and repairs".
5. **Deploy > New deployment > Web app**, Execute as **Me**, Who has access **Anyone**, Deploy.
6. Put the Web app URL (ends in `/exec`) in `src/data/leads.ts` and push.

To change who gets the email, edit `CONFIG.toEmail` in Code.gs, then **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
Optional: set `SHEET_ID` in Project Settings > Script properties to log every lead in a Google Sheet.
