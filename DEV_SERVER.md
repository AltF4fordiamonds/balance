Dev server (for SharedArrayBuffer)

Modern browsers require COOP/COEP headers to enable `SharedArrayBuffer`. A tiny dev server `server.js` is included to serve the files with the proper headers.

Run locally:

```bash
cd C:\Users\banan\Desktop\balance\balance
node server.js
# or: npm start
```

Then open: http://localhost:8000/
