Queued CSV imports
------------------

The CSV import now runs as a queued background job. When you upload a CSV via the UI it is stored under `storage/app/imports` and a job is dispatched to process it.

To enable the database queue driver for local development:

  1. Set in your `.env`:

     QUEUE_CONNECTION=database

  2. Run the jobs migration (a migration has been added in `database/migrations`):

     php artisan migrate

  3. Start a queue worker to process imports:

     php artisan queue:work --tries=3

Notes
- The job will create or update Inventory rows by SKU.
- If `MAIL_FROM_ADDRESS` is configured the job will send a brief low-stock summary to that address after processing.
- For long-running or large imports consider running `php artisan queue:work --memory=512 --timeout=3600` under a process supervisor.

If you want, I can update `DEV_NOTES.md` to link to this file or integrate the section directly.

Import record tracking
---------------------

When a CSV is uploaded the controller now creates a row in the `imports` table (model `App\\Models\\Import`). The job receives the import id and updates the record's `status`, `created_count`, `updated_count`, `error_count`, and `errors` when processing completes. This allows the UI to poll an endpoint and show import progress/results.

