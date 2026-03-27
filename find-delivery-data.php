<?php

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$spreadsheet = IOFactory::load('DELIVERY MONITORING 2025.xlsx');

// List all sheets
echo "=== ALL SHEETS IN WORKBOOK ===\n";
foreach ($spreadsheet->getAllSheets() as $sheet) {
    echo "- " . $sheet->getTitle() . "\n";
}

// Check the first sheet with more detail
$sheet = $spreadsheet->getSheet(0);
echo "\n=== FIRST SHEET: " . $sheet->getTitle() . " ===\n";

// Try to find first row with actual data
echo "\nSearching for first non-empty data row...\n";
for ($row = 1; $row <= 100; $row++) {
    $hasData = false;
    $dataCount = 0;
    $data = [];
    
    for ($col = 'A'; $col <= 'V'; $col++) {
        $value = $sheet->getCell($col . $row)->getValue();
        if ($value !== null && $value !== '' && !is_string($value) || (is_string($value) && strpos($value, '=') !== 0)) {
            $dataCount++;
            if ($dataCount <= 5) {
                $data[] = "$col: $value";
            }
        }
    }
    
    if ($dataCount > 5) {
        echo "\nFound data at row $row with $dataCount non-empty cells\n";
        echo "Sample: " . implode(", ", $data) . "...\n";
        
        // Show this row in detail
        echo "\nFull row $row:\n";
        for ($col = 'A'; $col <= 'V'; $col++) {
            $value = $sheet->getCell($col . $row)->getValue();
            if ($value !== null && $value !== '') {
                if (is_string($value) && strpos($value, '=') === 0) {
                    echo "  $col: [FORMULA] $value\n";
                } else {
                    echo "  $col: $value\n";
                }
            }
        }
        break;
    }
}
