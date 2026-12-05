import os
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

_tmp = tempfile.mkdtemp(prefix="shop-test-")
os.environ["SHOP_DB"] = str(Path(_tmp) / "test.db")
