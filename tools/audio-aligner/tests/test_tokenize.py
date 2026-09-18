from story_audio_aligner.tokenize import (
    alignable_tokens,
    clean_word_for_alignment,
    tokenize_content,
)


def test_tokenize_content_retains_display_offsets():
    content = "Don\u2019t stop\u2014now, please."

    assert [(token.text, token.char_start, token.char_end) for token in tokenize_content(content)] == [
        ("Don\u2019t", 0, 5),
        ("stop", 6, 10),
        ("now,", 11, 15),
        ("please.", 16, 23),
    ]


def test_clean_word_normalizes_english_punctuation():
    assert clean_word_for_alignment("\u2018Rabbit\u2019s!\"") == "rabbit's"
    assert [word for _, word in alignable_tokens("One -- two.")] == [
        "one",
        "two",
    ]
