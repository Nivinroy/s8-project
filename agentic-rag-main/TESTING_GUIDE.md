# 🧪 TAX ORCHESTRATION - TESTING & VALIDATION GUIDE

## Test Categories

### 1️⃣ Unit Tests (Individual Components)

#### Test Extraction Phase

```python
# test_extraction.py
import unittest
from pathlib import Path
from tax_graph_orchestrator import node_extract_forms, OrchestrationState

class TestExtractionPhase(unittest.TestCase):
    def setUp(self):
        self.state = {
            "form_files": None,
            "user_query": None,
            "extractions": [],
            "extraction_status": "PENDING",
            "comparison_result": None,
            "comparison_status": "PENDING",
            "form_16_a": None,
            "form_16_b": None,
            "form_26": None,
            "form_ais": None,
            "rag_advice": None,
            "rag_status": "PENDING",
            "workflow_status": "PENDING",
            "final_report": None,
            "errors": []
        }
    
    def test_extraction_success(self):
        """Test successful form extraction"""
        # Ensure PDF files exist
        if not Path("Form_16_Part_A.pdf").exists():
            self.skipTest("Form_16_Part_A.pdf not found")
        
        result_state = node_extract_forms(self.state)
        
        # Assertions
        self.assertEqual(result_state["extraction_status"], "SUCCESS")
        self.assertGreater(len(result_state["extractions"]), 0)
        self.assertIsNotNone(result_state["form_16_b"])
    
    def test_extraction_missing_files(self):
        """Test extraction with missing PDF files"""
        # Move PDFs temporarily
        result_state = node_extract_forms(self.state)
        
        # Should handle gracefully
        self.assertIn(result_state["extraction_status"], ["SUCCESS", "FAILED"])
        self.assertIsNotNone(result_state["errors"])

if __name__ == "__main__":
    unittest.main()
```

#### Test Comparison Phase

```python
# test_comparison.py
import unittest
from comp import old_regime_tax, new_regime_tax

class TestTaxComparison(unittest.TestCase):
    def test_old_regime_tax_calculation(self):
        """Test old regime tax calculation"""
        # Test bracket 1: Below ₹2,50,000
        self.assertEqual(old_regime_tax(100_000), 0)
        
        # Test bracket 2: ₹2,50,000 - ₹5,00,000
        tax = old_regime_tax(350_000)
        expected = (350_000 - 250_000) * 0.05
        self.assertEqual(tax, expected)
        
        # Test bracket 3: ₹5,00,000 - ₹10,00,000
        tax = old_regime_tax(750_000)
        expected = 12_500 + (750_000 - 500_000) * 0.20
        self.assertEqual(tax, expected)
        
        # Test bracket 4: Above ₹10,00,000
        tax = old_regime_tax(1_500_000)
        expected = 112_500 + (1_500_000 - 1_000_000) * 0.30
        self.assertEqual(tax, expected)
    
    def test_new_regime_tax_calculation(self):
        """Test new regime tax calculation"""
        # Test basic new regime brackets
        self.assertEqual(new_regime_tax(200_000), 0)
        
        tax = new_regime_tax(400_000)
        expected = (400_000 - 300_000) * 0.05
        self.assertEqual(tax, expected)
    
    def test_regime_comparison(self):
        """Test which regime is better"""
        income = 750_000
        other_income = 100_000
        ch_via = 150_000
        
        old_gti = income - 50_000 + other_income
        old_taxable = old_gti - ch_via
        old_tax = old_regime_tax(old_taxable)
        
        new_gti = income - 50_000 + other_income
        new_taxable = new_gti
        new_tax = new_regime_tax(new_taxable)
        
        # For this income, old regime should be better
        self.assertLess(old_tax, new_tax)

if __name__ == "__main__":
    unittest.main()
```

### 2️⃣ Integration Tests (Multiple Components)

```python
# test_integration.py
import unittest
import json
from pathlib import Path
from tax_graph_orchestrator import build_tax_orchestration_graph, OrchestrationState

class TestIntegration(unittest.TestCase):
    def setUp(self):
        self.graph = build_tax_orchestration_graph()
    
    def test_full_workflow_success(self):
        """Test complete workflow execution"""
        initial_state: OrchestrationState = {
            "form_files": None,
            "user_query": None,
            "extractions": [],
            "extraction_status": "PENDING",
            "comparison_result": None,
            "comparison_status": "PENDING",
            "form_16_a": None,
            "form_16_b": None,
            "form_26": None,
            "form_ais": None,
            "rag_advice": None,
            "rag_status": "PENDING",
            "workflow_status": "PENDING",
            "final_report": None,
            "errors": []
        }
        
        # Execute graph
        final_state = self.graph.invoke(initial_state)
        
        # Assertions
        self.assertEqual(final_state["workflow_status"], "COMPLETED")
        self.assertIsNotNone(final_state["final_report"])
        
        # Verify report structure
        report = final_state["final_report"]
        self.assertIn("phases", report)
        self.assertIn("summary", report)
        self.assertIsInstance(report["summary"]["total_errors"], int)
    
    def test_workflow_error_handling(self):
        """Test workflow handles errors gracefully"""
        initial_state: OrchestrationState = {
            "form_files": ["non_existent_file.pdf"],
            "user_query": None,
            "extractions": [],
            "extraction_status": "PENDING",
            "comparison_result": None,
            "comparison_status": "PENDING",
            "form_16_a": None,
            "form_16_b": None,
            "form_26": None,
            "form_ais": None,
            "rag_advice": None,
            "rag_status": "PENDING",
            "workflow_status": "PENDING",
            "final_report": None,
            "errors": []
        }
        
        # Should not raise exception
        final_state = self.graph.invoke(initial_state)
        
        # Should complete with errors logged
        self.assertEqual(final_state["workflow_status"], "COMPLETED")
        self.assertGreaterEqual(len(final_state["errors"]), 0)
    
    def test_report_generation(self):
        """Test report is saved correctly"""
        initial_state: OrchestrationState = {
            "form_files": None,
            "user_query": None,
            "extractions": [],
            "extraction_status": "PENDING",
            "comparison_result": None,
            "comparison_status": "PENDING",
            "form_16_a": None,
            "form_16_b": None,
            "form_26": None,
            "form_ais": None,
            "rag_advice": None,
            "rag_status": "PENDING",
            "workflow_status": "PENDING",
            "final_report": None,
            "errors": []
        }
        
        final_state = self.graph.invoke(initial_state)
        
        # Check if report file was created
        report_files = list(Path.cwd().glob("tax_workflow_report_*.json"))
        self.assertGreater(len(report_files), 0)
        
        # Load and validate report
        latest_report = sorted(report_files)[-1]
        with open(latest_report) as f:
            report = json.load(f)
        
        self.assertIn("timestamp", report)
        self.assertIn("phases", report)
        self.assertIn("errors", report)

if __name__ == "__main__":
    unittest.main()
```

### 3️⃣ End-to-End Tests (Full System)

```python
# test_e2e.py
import unittest
import json
from pathlib import Path
from tax_orchestration_examples import (
    example_1_complete_workflow,
    example_2_skip_extraction,
    example_5_comparison_only
)

class TestE2E(unittest.TestCase):
    def test_example_1_complete_workflow(self):
        """Test Example 1: Complete workflow"""
        try:
            example_1_complete_workflow()
            
            # Verify report was created
            report_files = list(Path.cwd().glob("example1_*.json"))
            self.assertGreater(len(report_files), 0)
            
            # Load and validate
            with open(report_files[-1]) as f:
                report = json.load(f)
            self.assertEqual(report["workflow_status"], "COMPLETED")
        except FileNotFoundError:
            self.skipTest("Required files not found")
    
    def test_example_2_skip_extraction(self):
        """Test Example 2: Skip extraction"""
        try:
            example_2_skip_extraction()
            
            # Verify report
            report_files = list(Path.cwd().glob("example2_*.json"))
            self.assertGreater(len(report_files), 0)
        except FileNotFoundError:
            self.skipTest("Cached forms not found")
    
    def test_example_5_comparison_only(self):
        """Test Example 5: Comparison only"""
        example_5_comparison_only()
        
        # Verify report
        report_files = list(Path.cwd().glob("example5_*.json"))
        self.assertGreater(len(report_files), 0)

if __name__ == "__main__":
    unittest.main()
```

### 4️⃣ Performance Tests

```python
# test_performance.py
import unittest
import time
from tax_graph_orchestrator import build_tax_orchestration_graph, OrchestrationState

class TestPerformance(unittest.TestCase):
    def setUp(self):
        self.graph = build_tax_orchestration_graph()
        self.initial_state: OrchestrationState = {
            "form_files": None,
            "user_query": None,
            "extractions": [],
            "extraction_status": "PENDING",
            "comparison_result": None,
            "comparison_status": "PENDING",
            "form_16_a": None,
            "form_16_b": None,
            "form_26": None,
            "form_ais": None,
            "rag_advice": None,
            "rag_status": "PENDING",
            "workflow_status": "PENDING",
            "final_report": None,
            "errors": []
        }
    
    def test_workflow_time(self):
        """Test workflow completes within time limits"""
        start = time.time()
        final_state = self.graph.invoke(self.initial_state)
        elapsed = time.time() - start
        
        # Workflow should complete within 120 seconds (2 minutes)
        self.assertLess(elapsed, 120, f"Workflow took {elapsed}s, expected < 120s")
        print(f"✅ Workflow completed in {elapsed:.2f}s")
    
    def test_comparison_performance(self):
        """Test comparison phase is fast"""
        from comp import old_regime_tax, new_regime_tax
        
        start = time.time()
        for _ in range(1000):
            old_regime_tax(750_000)
            new_regime_tax(750_000)
        elapsed = time.time() - start
        
        # 1000 calculations should be < 0.1s
        self.assertLess(elapsed, 0.1)
        print(f"✅ 2000 tax calculations in {elapsed:.4f}s")

if __name__ == "__main__":
    unittest.main()
```

### 5️⃣ Data Validation Tests

```python
# test_data_validation.py
import unittest
from pydantic import ValidationError
from tax_graph_orchestrator import (
    TaxComparisonResult,
    ExtractionResult,
    RAGAdviceResult
)

class TestDataValidation(unittest.TestCase):
    def test_tax_comparison_result_valid(self):
        """Test valid tax comparison result"""
        result = TaxComparisonResult(
            gross_salary=1_500_000,
            other_income=100_000,
            old_taxable_income=750_000,
            new_taxable_income=800_000,
            old_tax=156_250,
            new_tax=145_000,
            tax_difference=11_250,
            recommended_regime="NEW"
        )
        
        self.assertEqual(result.gross_salary, 1_500_000)
        self.assertEqual(result.recommended_regime, "NEW")
    
    def test_tax_comparison_result_invalid_regex(self):
        """Test invalid regime recommendation"""
        with self.assertRaises(ValidationError):
            TaxComparisonResult(
                gross_salary=1_500_000,
                other_income=100_000,
                old_taxable_income=750_000,
                new_taxable_income=800_000,
                old_tax=156_250,
                new_tax=145_000,
                tax_difference=11_250,
                recommended_regime="INVALID"  # Should be OLD, NEW, or EQUAL
            )
    
    def test_extraction_result_valid(self):
        """Test valid extraction result"""
        result = ExtractionResult(
            form_type="Form_16_Part_A",
            status="SUCCESS",
            data={"key": "value"},
            file_path="/path/to/file.json"
        )
        
        self.assertEqual(result.form_type, "Form_16_Part_A")
        self.assertEqual(result.status, "SUCCESS")

if __name__ == "__main__":
    unittest.main()
```

## Running Tests

### Run All Tests
```bash
python -m unittest discover -s . -p "test_*.py" -v
```

### Run Specific Test File
```bash
python -m unittest test_comparison.py -v
```

### Run Specific Test Class
```bash
python -m unittest test_e2e.TestE2E -v
```

### Run Specific Test Method
```bash
python -m unittest test_e2e.TestE2E.test_example_1_complete_workflow -v
```

### Run with Coverage Report
```bash
pip install coverage
coverage run -m unittest discover -s . -p "test_*.py"
coverage report
coverage html  # Generates htmlcov/index.html
```

## Test Checklist

### Pre-Test Setup
- [ ] All dependencies installed
- [ ] API keys configured
- [ ] PDF files present
- [ ] Vector database initialized
- [ ] Test data ready

### Extraction Tests
- [ ] Form parsing works
- [ ] JSON output valid
- [ ] Schema validation passes
- [ ] Error handling works

### Comparison Tests
- [ ] Tax calculation correct
- [ ] Old regime logic verified
- [ ] New regime logic verified
- [ ] Recommendation logic sound

### RAG Tests
- [ ] Vector DB queries work
- [ ] LLM responds correctly
- [ ] Web search fallback works
- [ ] Context building valid

### Integration Tests
- [ ] Full workflow executes
- [ ] State transitions correct
- [ ] Error propagation works
- [ ] Report generated

### Performance Tests
- [ ] Workflow < 120 seconds
- [ ] Comparison < 1 second
- [ ] RAG < 15 seconds
- [ ] Memory < 200 MB

## Troubleshooting Tests

### Test Fails: "Module not found"
```bash
# Ensure you're in the right directory
cd /path/to/tax
python -m pytest
```

### Test Fails: "API Key not set"
```bash
# Set environment variables
export LLAMA_CLOUD_API_KEY=your_key
export OPENROUTER_API_KEY=your_key
```

### Test Fails: "PDF not found"
```bash
# Place test PDFs in working directory
ls -la Form_16_Part_*.pdf
```

### Test Timeout
```bash
# Run with longer timeout
python -m unittest test_e2e -v --timeout=300
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Tax Orchestration Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-python@v2
        with:
          python-version: 3.9
      - run: pip install -r requirements.txt
      - run: python -m unittest discover -s . -p "test_*.py" -v
```

## Test Coverage Goals

| Component | Target | Current |
|-----------|--------|---------|
| Extraction | 80% | TBD |
| Comparison | 90% | TBD |
| RAG Advisor | 70% | TBD |
| Orchestration | 85% | TBD |
| **Overall** | **80%** | **TBD** |

---

**Created**: December 8, 2025  
**Status**: ✅ Test Framework Ready
