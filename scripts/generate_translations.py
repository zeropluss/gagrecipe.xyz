import os
import posixpath
import re
from pathlib import Path
from typing import Dict, List, Tuple

from bs4 import BeautifulSoup, NavigableString, Comment, Doctype
import argostranslate.translate

BASE_DIR = Path(__file__).resolve().parents[1]
LANGUAGES = {
    "de": "German",
    "fr": "French",
    "it": "Italian",
    "es": "Spanish",
}

SKIP_TAGS = {"script", "style", "code", "pre", "noscript"}
ATTRIBUTE_TRANSLATION_KEYS = {
    "title",
    "alt",
    "aria-label",
    "placeholder",
    "summary",
    "data-label",
    "data-title",
    "data-tooltip",
}
META_NAME_TRANSLATE = {
    "description",
    "keywords",
    "author",
    "og:title",
    "og:description",
    "twitter:title",
    "twitter:description",
}


def collect_base_files() -> List[Path]:
    html_files: List[Path] = []
    for path in BASE_DIR.rglob("*.html"):
        # skip already translated files
        if any(path.stem.endswith(f"-{lang}") for lang in LANGUAGES):
            continue
        if path.name.startswith("index-"):
            continue
        # Skip language-specific directories such as .git etc
        html_files.append(path)
    return sorted(html_files)


def build_translation_targets(base_files: List[Path]) -> Dict[str, Dict[str, Path]]:
    mapping: Dict[str, Dict[str, Path]] = {}
    for base in base_files:
        rel = base.relative_to(BASE_DIR).as_posix()
        mapping[rel] = {}
        parent = base.relative_to(BASE_DIR).parent
        stem = base.stem
        for lang in LANGUAGES:
            translated_name = f"{stem}-{lang}.html"
            mapping[rel][lang] = (BASE_DIR / parent / translated_name)
    # Ensure existing localized index pages are referenced
    for lang in LANGUAGES:
        key = "index.html"
        mapping.setdefault(key, {})[lang] = BASE_DIR / f"index-{lang}.html"
    return mapping


def should_translate_text(text: str) -> bool:
    if not text:
        return False
    stripped = text.strip()
    if not stripped:
        return False
    if stripped.startswith("<!--") and stripped.endswith("-->"):
        return False
    if re.fullmatch(r"[0-9\\s\\-\\–\\/\\|\\.,:;!?()]+", stripped):
        return False
    if any(token in stripped for token in ("{", "}", "[")):
        return True
    return True


def translate_string(text: str, lang: str, cache: Dict[str, str]) -> str:
    if not text:
        return text
    match = re.match(r"^(\s*)(.*?)(\s*)$", text, flags=re.S)
    if not match:
        return text
    leading, core, trailing = match.groups()
    if not core.strip():
        return text
    cache_key = (core, lang)
    if cache_key in cache:
        translated = cache[cache_key]
    else:
        translated = argostranslate.translate.translate(core, "en", lang)
        cache[cache_key] = translated
    return f"{leading}{translated}{trailing}"


def translate_text_nodes(soup: BeautifulSoup, lang: str, cache: Dict[Tuple[str, str], str]) -> None:
    for element in soup.find_all(string=True):
        if isinstance(element, (Comment, Doctype)):
            continue
        parent = element.parent
        if parent.name in SKIP_TAGS:
            continue
        original = str(element)
        if not should_translate_text(original):
            continue
        translated = translate_string(original, lang, cache)
        element.replace_with(translated)


def translate_attributes(soup: BeautifulSoup, lang: str, cache: Dict[Tuple[str, str], str]) -> None:
    for tag in soup.find_all(True):
        # Translate selected attributes
        for attr in ATTRIBUTE_TRANSLATION_KEYS:
            if attr in tag.attrs:
                value = tag[attr]
                if isinstance(value, list):
                    continue
                if not value or value.strip().startswith("http"):
                    continue
                translated = translate_string(value, lang, cache)
                tag[attr] = translated
        # Meta tags
        if tag.name == "meta" and "content" in tag.attrs:
            name = tag.get("name") or tag.get("property")
            if not name:
                continue
            if name in META_NAME_TRANSLATE and not tag["content"].startswith("http"):
                content = tag["content"]
                translated = translate_string(content, lang, cache)
                tag["content"] = translated


def adjust_internal_links(soup: BeautifulSoup, base_rel: str, lang: str, mapping: Dict[str, Dict[str, Path]]) -> None:
    for tag in soup.find_all(True):
        for attr in ("href", "action"):
            if attr not in tag.attrs:
                continue
            value = tag[attr]
            if isinstance(value, list) or not value:
                continue
            if value.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "data:", "//")):
                continue
            if value.startswith("#"):
                continue
            if value in ("/", "./"):
                if lang in mapping.get("index.html", {}):
                    tag[attr] = f"/index-{lang}.html"
                continue
            if value in ("/blog", "/blog/"):
                tag[attr] = f"/blog/index-{lang}.html"
                continue
            normalized = None
            if value.startswith('/'):
                normalized = value.lstrip('/')
            else:
                base_dir = posixpath.dirname(base_rel)
                combined = posixpath.normpath(posixpath.join(base_dir, value))
                normalized = combined.lstrip('/')
            if normalized in mapping and lang in mapping[normalized]:
                target_path = mapping[normalized][lang].relative_to(BASE_DIR).as_posix()
                tag[attr] = '/' + target_path

        # Update og:url and canonical links
        if tag.name == "meta" and tag.get("property") == "og:url":
            content = tag.get("content")
            if content:
                tag["content"] = update_url_language(content, base_rel, lang)
        if tag.name == "link" and tag.get("rel"):
            rels = [r.lower() for r in tag.get("rel")]
            if "canonical" in rels:
                href = tag.get("href")
                if href:
                    tag["href"] = update_url_language(href, base_rel, lang)
            if "alternate" in rels and tag.get("hreflang") == lang:
                href = tag.get("href")
                if href:
                    tag["href"] = update_url_language(href, base_rel, lang)


def update_url_language(url: str, base_rel: str, lang: str) -> str:
    if url.startswith("http"):
        parts = url.split('/')
        filename = parts[-1] if parts[-1] else 'index.html'
        if filename in ("", "index", "index.html"):
            new_filename = f"index-{lang}.html"
        else:
            stem = filename
            if '?' in stem:
                stem = stem.split('?', 1)[0]
            if '#' in stem:
                stem = stem.split('#', 1)[0]
            if not stem.endswith('.html'):
                return url
            name = stem
            if name.endswith('.html'):
                stem_only = name[:-5]
            else:
                stem_only = name
            new_filename = f"{stem_only}-{lang}.html"
        parts[-1] = new_filename
        return '/'.join(parts)
    if url.startswith('/'):
        return update_url_language(f"https://placeholder{url}", base_rel, lang).replace('https://placeholder', '')
    return url


def update_html_language_attr(soup: BeautifulSoup, lang: str) -> None:
    html_tag = soup.find("html")
    if html_tag:
        html_tag["lang"] = lang


def process_file(base_path: Path, lang: str, mapping: Dict[str, Dict[str, Path]], cache: Dict[Tuple[str, str], str]) -> Tuple[Path, bool]:
    rel_path = base_path.relative_to(BASE_DIR).as_posix()
    output_path = mapping[rel_path][lang]
    with base_path.open("r", encoding="utf-8") as f:
        soup = BeautifulSoup(f, "lxml")
    update_html_language_attr(soup, lang)
    translate_text_nodes(soup, lang, cache)
    translate_attributes(soup, lang, cache)
    adjust_internal_links(soup, rel_path, lang, mapping)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", encoding="utf-8") as f:
        f.write(str(soup))
    return output_path, True


def main():
    all_base_files = collect_base_files()
    mapping = build_translation_targets(all_base_files)
    target_filter = os.environ.get("TARGET_FILES")
    if target_filter:
        targets = {target.strip() for target in target_filter.split(",") if target.strip()}
        base_files = [bf for bf in all_base_files if bf.relative_to(BASE_DIR).as_posix() in targets]
    else:
        base_files = all_base_files
    cache: Dict[Tuple[str, str], str] = {}
    force = os.environ.get("FORCE_TRANSLATE") == "1"
    for base_file in base_files:
        rel = base_file.relative_to(BASE_DIR).as_posix()
        print(f"Processing {rel}...")
        for lang in LANGUAGES:
            output_path = mapping[rel][lang]
            if output_path.exists() and not force:
                print(f"  - Skipping {lang}, file already exists: {output_path.relative_to(BASE_DIR)}")
                continue
            print(f"  - Translating to {lang} -> {output_path.relative_to(BASE_DIR)}")
            try:
                process_file(base_file, lang, mapping, cache)
            except Exception as exc:
                print(f"    ! Failed for {lang} on {rel}: {exc}")


if __name__ == "__main__":
    main()
