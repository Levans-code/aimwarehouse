Developer notes — running the frontend dev server on Windows

Problem

On Windows with PowerShell, running `npm run dev` can fail with an error like:

"npm : File C:\Users\...\npm.ps1 cannot be loaded because running scripts is disabled on this system."

Why this happens

PowerShell has an ExecutionPolicy that can block running scripts (including the npm PowerShell shim). You can either change the policy for your user/machine, use a wrapper that launches PowerShell with a temporary bypass, or use a different shell (Git Bash / WSL).

Quick, safe options

1) Run the included batch wrapper (recommended, no config changes):

  start-dev.bat

This runs PowerShell with an ExecutionPolicy Bypass only for that invocation and launches `npm run dev`.

2) Run the included PowerShell wrapper (if your system allows running PS scripts):

  start-dev.ps1

Note: If PS blocks local script execution, the batch wrapper still works.

3) NPM script helper

   You can now run the batch wrapper from npm using the shortcut:

     npm run dev:win

   This runs the repository helper `start-dev.bat` (same behavior as running the batch file directly).

4) Cross-platform npm helper

   A convenience script is available that detects your platform and launches the appropriate dev command:

     npm run dev:local

   - On Windows this will invoke `start-dev.bat`.
   - On other platforms it will run the normal `npm run dev` (Vite).

   If you want to explicitly run the PowerShell wrapper via npm, you can use:

     npm run dev:ps1

   The helper supports a dry-run mode to verify detection logic without starting servers:

     node ./scripts/dev-run.js --dry-run


Make the policy change permanently (optional)

If you'd like to allow running signed scripts for your user permanently (no wrappers needed):

  Open PowerShell (no admin required) and run:

  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force

If you want to set it machine-wide (requires admin):

  Start PowerShell as Administrator and run:

  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Force

Security note: RemoteSigned allows running local scripts but requires downloaded scripts to be signed. Choose the scope appropriate for your security posture.

Alternatives

- Use Git Bash or WSL and run `npm run dev` there.
- Run Vite directly via node: `node ./node_modules/vite/bin/vite.js` (avoids npm shim but still requires Node).

If you'd like, I can:
- Add a short npm script that calls the batch file, or
- Add a Makefile / npm-run wrapper for other shells.

Tell me which option you prefer and I will implement the corresponding repository helper or give step-by-step instructions.


Inventory alerts and scheduling
--------------------------------

We added an Artisan command to list low-stock items and optionally email an admin:

  php artisan inventory:alert --limit=50

What it does
- Prints a table of items where `quantity <= min_stock_level` (limited by --limit).
- If `MAIL_FROM_ADDRESS` (or `mail.from.address` in config) is set, it will attempt to send a short email report to that address.

Scheduling
- A Console Kernel was added at `app/Console/Kernel.php` to schedule the command daily at 08:00. If you use a scheduler runner (cron, or your Herd equivalent), add the Laravel scheduler entry:

  * * * * * php /path/to/artisan schedule:run >> /dev/null 2>&1

Testing the notification
- If you do not have mail configured, the command will print a message and skip sending. To test email locally, set mail settings in your `.env`, for example using Mailtrap or SMTP:

  MAIL_MAILER=smtp
  MAIL_HOST=smtp.mailtrap.io
  MAIL_PORT=2525
  MAIL_USERNAME=your_username
  MAIL_PASSWORD=your_password
  MAIL_FROM_ADDRESS=admin@example.com

Then run:

  php artisan inventory:alert --limit=10

and you should see the command print the table and a message `Notification sent to admin@example.com` if configured.

Notes
- The email body is intentionally small; for large numbers of items you may want to send a summary and attach a CSV.
- Next steps you may want: schedule hourly/daily, send to multiple recipients, or post to Slack via webhook.
