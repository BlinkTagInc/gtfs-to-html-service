# GTFS to HTML as a Service

This project is a Next.js app that runs on a server and uses [GTFS-to-HTML](https://github.com/BlinkTagInc/gtfs-to-html) to generate HTML or CSV schedules from transit data in GTFS format.

Try it out at https://run.gtfstohtml.com/.

## Setup

Use Node.js 24.22.3 or later on the 24.x line, or Node.js 26 or later, and pnpm 12.28.0.

### Install dependencies

    pnpm install --frozen-lockfile

## Running Locally

    pnpm dev

Run `pnpm lint` to check linting and formatting, `pnpm format` to format files,
and `pnpm typecheck` and `pnpm test` to check types and run the tests.

### File uploads (Vercel Blob)

Connect a **private** Vercel Blob store to the project and set `BLOB_READ_WRITE_TOKEN` in Development, Preview, and Production. Client upload authorization requires this static token; `BLOB_STORE_ID` and
`BLOB_WEBHOOK_PUBLIC_KEY` alone are not sufficient for this integration. Keep
the token server-side. Add it to `.env.local` for local development.

Set `CRON_SECRET` to a random secret in production. The daily Vercel cron in
`vercel.json` deletes completed uploads older than 24 hours; depending on the
schedule, an abandoned upload can remain for up to about 48 hours. Configure
and monitor this job before enabling public uploads. Local development does
not run Vercel cron automatically.

The browser uploads ZIPs directly to Blob, with a **50 MB (50,000,000 bytes)**
limit enforced both in the form and in the upload token. Uploads remain
anonymous. Server-issued signed tickets authorize upload, generation, and
cleanup for a unique private pathname. Upload tokens expire after 15 minutes;
generation tickets expire after one hour. No filenames or permanent Blob URLs
are exposed publicly.

Each ticket can authorize one upload token and one generation attempt. Private
Blob markers use conditional creation (`allowOverwrite: false`) to arbitrate
claims across instances without Redis. Claims remain consumed on errors; retry
with a new upload. Cleanup replaces consumed uploads with empty placeholders
so unexpired no-overwrite client tokens cannot recreate their paths. The daily
cron removes placeholders and claim markers after 24 hours. This adds two small
Blob writes per upload plus a cleanup overwrite. Provider outages fail claims
closed; cleanup failures are logged and retried by cron.

## Setting up in production

    git clone https://github.com/BlinkTagInc/gtfs-to-html-service.git
    cd gtfs-to-html-service
    pnpm install --frozen-lockfile
    pnpm build

Each Node.js process admits one active job, covering download, extraction, generation, and response streaming to limit temporary disk and memory usage. Overlapping requests to that process receive `GENERATION_BUSY` and can be retried (HTTP 503 for direct ZIP requests, an error event for streaming requests whose headers have already been sent). Separate Vercel instances can run jobs independently. Worker isolation does not increase the function's memory limit.

Both file uploads and URL submissions extract and import only the files used by
GTFS-to-HTML: `agency.txt`, `calendar.txt`, `calendar_dates.txt`, `feed_info.txt`,
`frequencies.txt`, `routes.txt`, `shapes.txt`, `stop_times.txt`, `stops.txt`,
`trips.txt`, `route_attributes.txt`, `stop_attributes.txt`, `timetable_notes.txt`,
`timetable_notes_references.txt`, `timetable_pages.txt`, `timetable_stop_order.txt`,
and `timetables.txt`. Other files, including `directions.txt`, fares, transfers,
and translations, are skipped before decompression. Archive safety checks still
apply to the whole ZIP. The allowlist in `src/lib/prepare-gtfs.ts` should be
reviewed when upgrading GTFS-to-HTML or its GTFS dependency.

The form requests `Accept: application/x-ndjson` to receive live generation messages, then archive metadata, base64 ZIP chunks, and a completion event on the same response. This avoids storing download state across function instances. Clients without that Accept header continue to receive a direct ZIP response. Public GTFS errors retain their messages and codes; unexpected infrastructure failures receive a generic message. Raw worker stderr and full exception objects remain server-side. The form retains the latest 200 messages and downloads only after receiving the completion event and checking the ZIP size. Interrupted streams do not produce a partial download.

## Contributing

Pull requests are welcome, as is feedback and [reporting issues](https://github.com/blinktaginc/gtfs-to-html-service/issues).
