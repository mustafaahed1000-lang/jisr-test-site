import sys, os
sys.path.insert(0, os.environ.get("JISR_TRAFILATURA_PATH", "/home/ubuntu/py-trafilatura"))
import trafilatura
html = sys.stdin.buffer.read().decode("utf-8", "ignore")
out = trafilatura.extract(html, include_tables=True, include_comments=False, favor_recall=True) or ""
sys.stdout.buffer.write(out.encode("utf-8"))
