import argparse
import re
from pathlib import Path

import argostranslate.translate

CHINESE_PATTERN = re.compile(r"[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+")

def translate_content(text: str) -> str:
    cache = {}
    def replace(match: re.Match) -> str:
        snippet = match.group(0)
        if snippet in cache:
            return cache[snippet]
        translated = argostranslate.translate.translate(snippet, "zh", "en")
        cache[snippet] = translated
        return translated
    return CHINESE_PATTERN.sub(replace, text)


def process_file(path: Path) -> None:
    original = path.read_text(encoding="utf-8")
    translated = translate_content(original)
    if translated != original:
        path.write_text(translated, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Translate Chinese text to English in files.")
    parser.add_argument("files", nargs="+", help="Files to process")
    args = parser.parse_args()
    for file_path in args.files:
        process_file(Path(file_path))

if __name__ == "__main__":
    main()
