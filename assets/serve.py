import functools
import http.server
import os
import re
import threading
import webbrowser


ROOT = os.path.dirname(os.path.abspath(__file__))
HOST = "127.0.0.1"
PORT = 8765


class RangeRequestHandler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        range_header = self.headers.get("Range")
        path = self.translate_path(self.path)
        if not range_header or not os.path.isfile(path):
            self._range_start = None
            self._range_length = None
            return super().send_head()

        try:
            source = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        size = os.fstat(source.fileno()).st_size
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", range_header.strip())
        if not match or (not match.group(1) and not match.group(2)):
            source.close()
            self._send_range_error(size)
            return None

        if match.group(1):
            start = int(match.group(1))
            end = int(match.group(2)) if match.group(2) else size - 1
        else:
            suffix_length = int(match.group(2))
            start = max(0, size - suffix_length)
            end = size - 1

        if start >= size or start > end:
            source.close()
            self._send_range_error(size)
            return None

        end = min(end, size - 1)
        self._range_start = start
        self._range_length = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.send_header("Content-Length", str(self._range_length))
        self.send_header(
            "Last-Modified", self.date_time_string(os.fstat(source.fileno()).st_mtime)
        )
        self.end_headers()
        return source

    def _send_range_error(self, size):
        self.send_response(416)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", "bytes */%d" % size)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def copyfile(self, source, outputfile):
        if self._range_start is None:
            return super().copyfile(source, outputfile)

        source.seek(self._range_start)
        remaining = self._range_length
        while remaining:
            chunk = source.read(min(64 * 1024, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)


def main():
    handler = functools.partial(RangeRequestHandler, directory=ROOT)
    try:
        server = http.server.ThreadingHTTPServer((HOST, PORT), handler)
    except OSError as error:
        print("Could not start Kite Game server on port %d: %s" % (PORT, error))
        input("Press Enter to close.")
        return 1

    url = "http://127.0.0.1:%d/" % PORT
    print("Kite Game is running at %s" % url)
    print("Close this window to stop the server.")
    threading.Timer(0.5, webbrowser.open, args=(url,)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
