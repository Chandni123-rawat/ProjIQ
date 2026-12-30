from eval.evaluator import run_offline_evaluation


def test_offline_golden_dataset_evaluation():
    results = run_offline_evaluation()
    assert len(results) == 3
    for item in results:
        assert item["passed"] is True
        assert item["schema_valid"] is True
        assert item["trajectory_ok"] is True
        assert item["duplicate_count"] == 0
        assert item["forbidden_hits"] == []
        assert item["relevant"] is True
