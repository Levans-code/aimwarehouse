<?php

ini_set('memory_limit', '512M');

require __DIR__ . '/vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Reader\Xls;

try {
    $file = 'MASTERFILE_2025.xls';
    
    echo "Loading Excel file: $file\n";
    echo "File size: " . number_format(filesize($file) / 1024 / 1024, 2) . " MB\n\n";
    
    // Use read filters to load only what we need
    $reader = new Xls();
    $reader->setReadDataOnly(true);
    
    // First, just load the first 50 rows to analyze structure
    $chunkFilter = new class implements \PhpOffice\PhpSpreadsheet\Reader\IReadFilter {
        private $startRow = 1;
        private $endRow = 100;
        
        public function readCell(string $columnAddress, int $row, string $worksheetName = ''): bool {
            return ($row >= $this->startRow && $row <= $this->endRow);
        }
    };
    
    $reader->setReadFilter($chunkFilter);
    $spreadsheet = $reader->load($file);
    $worksheet = $spreadsheet->getActiveSheet();
    
    echo "Sheet Name: " . $worksheet->getTitle() . "\n";
    echo "Highest Row: " . $worksheet->getHighestRow() . "\n";
    echo "Highest Column: " . $worksheet->getHighestColumn() . "\n\n";
    
    // Get header row
    echo "=== ROW 1 (ALL COLUMNS A-Z) ===\n";
    $highestColumn = $worksheet->getHighestColumn();
    echo "Highest column detected: $highestColumn\n\n";
    $headers = [];
    for ($col = 'A'; $col <= 'Z'; $col++) {
        $value = $worksheet->getCell($col . '1')->getValue();
        $headers[$col] = $value;
        $displayValue = !empty(trim($value ?? '')) ? $value : '(empty)';
        echo "$col: $displayValue\n";
    }
    
    echo "\n=== SAMPLE DATA ROW (Row 2) ===\n";
    for ($col = 'A'; $col <= $highestColumn; $col++) {
        $header = $headers[$col] ?? "Column $col";
        $value = $worksheet->getCell($col . '2')->getValue();
        if (!empty(trim($value ?? ''))) {
            echo "$col ($header): $value\n";
        }
    }
    
    // Count total rows without loading all
    echo "\n=== FILE STATISTICS ===\n";
    echo "Note: Loading only first 100 rows to analyze structure\n";
    echo "Actual file may have more rows\n";
    
    // Analyze data types
    echo "\n=== COLUMN TYPE ANALYSIS ===\n";
    $nonEmptyHeaders = array_filter($headers, fn($h) => !empty(trim($h ?? '')));
    echo "Columns with headers: " . count($nonEmptyHeaders) . "\n";
    echo "Analyzing first 10 rows for each column...\n\n";
    
    foreach ($headers as $col => $header) {
        if (empty(trim($header ?? ''))) continue;
        
        $sampleValues = [];
        for ($row = 2; $row <= min(11, $worksheet->getHighestRow()); $row++) {
            $value = $worksheet->getCell($col . $row)->getValue();
            if (!empty(trim($value ?? ''))) {
                $sampleValues[] = $value;
            }
        }
        echo "$header ($col): " . implode(', ', array_slice($sampleValues, 0, 3)) . (count($sampleValues) > 3 ? '...' : '') . "\n";
    }
    
    echo "\nAnalysis complete!\n";
    
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . "\n";
    echo "Line: " . $e->getLine() . "\n";
}
