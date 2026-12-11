# Redirect Verdict

A short-link import can report success while campaign traffic goes to the wrong destination. Redirect Verdict compares expected before/after redirect records and tells an agent whether to block approval, what changed, and which short links are affected.

## Run locally

Requires Node.js 20+. No dependencies to install.

- `node verify.mjs`: core checks plus actual MCP stdio handshake, tool discovery and two calls.
- `python3 -m http.server 8765 --bind 127.0.0.1`: open http://127.0.0.1:8765/ to try the same comparator interactively (two examples or editable JSON).
- MCP client: configure stdio command `node` with the full path to `server.mjs` as its argument. Use `audit_fixture` on `case-a` and `case-b`.

Each record has `domain`, `slug`, `target` and an integer redirect `status` (301/302/303/307/308). Duplicate keys and invalid values stop the check with an input error, rather than producing a misleading clean verdict. The browser and the MCP server share `core.mjs`. The prototype compares snapshots only; it never fetches a live URL or claims to verify DNS, execution, or analytics. Use audit_snapshots to compare supplied exports from an MCP client.

You can also open the self-contained demo.html directly without a server.

[Try the public demo](https://redirect-verdict-vubni.vercel.app/).
