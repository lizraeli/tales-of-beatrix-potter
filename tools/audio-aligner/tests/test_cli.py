from story_audio_aligner.cli import main


def test_cli_prints_help(capsys):
    assert main([]) == 0
    assert "Prepare narration timing data" in capsys.readouterr().out
