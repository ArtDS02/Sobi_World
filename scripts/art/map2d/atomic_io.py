# Safe JSON writing for the map tools: write a temp file in the target's folder, then os.replace it over the target. Windows can
# lock a file for a moment (OSError, Errno 22), so the whole write is retried up to 5 times, 0.3 s apart. The bytes written are
# exactly what json.dump gives (UTF-8, LF, indent 1); `final_newline` adds the one trailing "\n" some of the files carry.
import json
import os
import tempfile
import time

TRIES = 5
PAUSE = 0.3


def write_json(path, data, final_newline=False):
    folder = os.path.dirname(os.path.abspath(path))
    last = None
    for attempt in range(TRIES):
        tmp = None
        try:
            fd, tmp = tempfile.mkstemp(prefix=".tmp_", suffix=".json", dir=folder)
            with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
                json.dump(data, f, ensure_ascii=False, indent=1)
                if final_newline:
                    f.write("\n")
            os.replace(tmp, path)
            return
        except OSError as e:
            last = e
            if tmp and os.path.exists(tmp):
                try:
                    os.remove(tmp)
                except OSError:
                    pass
            if attempt < TRIES - 1:
                time.sleep(PAUSE)
    raise last
