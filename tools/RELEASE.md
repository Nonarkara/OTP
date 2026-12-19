# OTP public release

The server runs on loopback behind the OTP tunnel. Set the public host in the launch agent environment. This turns on scenario-only requests on the origin, including over loopback. For editable synthetic examples, run a separate development origin without a public host.

The public tunnel ran on the Mac Studio at the 14 December 2026 release. Confirm that `com.cloudflare.tunnel.otp` and `org.nonarkara.otp` are active on the publication host before switching revisions. The Studio stores releases under `$HOME/Library/Application Support/OTP/releases`. A development checkout can prepare the archive and transfer it to the Studio for manifest verification and staging.

1. Run the Node tests and the Python cost check. Review the site and regenerate the tracked A4 PDF from the rendered report when it changes.
2. Run the target revision's `tools/prepare-release.sh SHA /absolute/releases-directory`. Use the revision directory the command prints. Inside it, run `shasum -a 256 -c SHA256SUMS`. The server and manifest use `app/public-documents.txt` for the document allowlist. Review changes to that list before publishing.
3. Launch that directory’s `app/server.js` on a spare loopback port with the public host configured. Check all five pages, one old address such as `/kb.html`, the documents, the PDF and the two-visitor demo flow. Compare the response bytes with the manifest.
4. Preserve the previous launch agent configuration. Set its Node script argument and working directory to the prepared revision. Reload the service on its existing port and leave the tunnel running. Check the public responses against the manifest.
5. If the service or public byte checks fail, reload the previous revision and verify the same routes. Keep the previous revision directory available for rollback.

The origin keeps at most 128 synthetic sessions, each with a 30-minute lifetime and 128 audit entries including the seed case. Reset replaces that session’s engine and renews its lifetime. The registry index is shared across sessions. Logs should be rotated separately by the host administrator.
