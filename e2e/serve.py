import os, sys
if len(sys.argv)>1: os.chdir(sys.argv[1])
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

# Parallel browser contexts burst-load many small sprites at once.
ThreadingHTTPServer.request_queue_size = 128
ThreadingHTTPServer(("127.0.0.1", 4173), SimpleHTTPRequestHandler).serve_forever()
