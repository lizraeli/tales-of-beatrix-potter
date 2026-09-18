"""Tokenize canonical page text while retaining source character offsets."""

from __future__ import annotations

import re

from story_audio_aligner.models import ContentToken

_SEPARATORS = frozenset(" \t\n\r\u2014\u2013")
_NON_ALIGNMENT_CHARACTERS = re.compile(r"[^a-zA-Z']")


def tokenize_content(content: str) -> list[ContentToken]:
    """Split text on whitespace and long dashes, preserving punctuation."""
    tokens: list[ContentToken] = []
    index = 0

    while index < len(content):
        while index < len(content) and content[index] in _SEPARATORS:
            index += 1
        if index >= len(content):
            break

        start = index
        while index < len(content) and content[index] not in _SEPARATORS:
            index += 1
        tokens.append(ContentToken(content[start:index], start, index))

    return tokens


def clean_word_for_alignment(word: str) -> str:
    """Normalize one English display token for the CTC model."""
    return _NON_ALIGNMENT_CHARACTERS.sub(
        "",
        word.replace("\u2019", "'"),
    ).lower()


def alignable_tokens(content: str) -> list[tuple[ContentToken, str]]:
    """Return source tokens paired with their non-empty alignment form."""
    result: list[tuple[ContentToken, str]] = []
    for token in tokenize_content(content):
        cleaned = clean_word_for_alignment(token.text)
        if cleaned:
            result.append((token, cleaned))
    return result
