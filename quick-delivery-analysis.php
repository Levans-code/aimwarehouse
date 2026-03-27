<?php

ini_set('memory_limit', '512M');

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;

$spreadsheet = IOFactory::load('DELIVERY MONITORING 2025.xlsx');

echo "=== DELIVERY MONITORING 2025 - COMPLETE STRUCTURE ===\n\n";

// Show all sheets
echo "SHEETS:\n";
foreach ($spreadsheet->getAllSheets() as $idx => $sheet) {
    echo "  " . ($idx + 1) . ". " . $sheet->getTitle() . "\n";
}

// Analyze ODOO RR sheet (main delivery sheet)
echo "\n\n=== MAIN SHEET: ODOO RR ===\n";
$sheet = $spreadsheet->getSheet(0);

// Headers at row 5
$headers = [];
for ($col = 'A'; $col <= 'V'; $col++) {
    $val = $sheet->getCell($col . '5')->getValue();
    if ($val) $headers[$col] = $val;
}

echo "\nCOLUMNS:\n";
foreach ($headers as $col => $header) {
    echo "  $col: $header\n";
}

// Try to get one good data row (search rows 100-200)
echo "\n\nSAMPLE DATA (searching for populated row):\n";
$foundData = false;
for ($testRow = 100; $testRow <= 200 && !$foundData; $testRow++) {
    $dataCount = 0;
    $sampleData = [];
    
    foreach (['B', 'C', 'D', 'H', 'K', 'L', 'N', 'U'] as $col) {
        $val = $sheet->getCell($col . $testRow)->getValue();
        if ($val && !is_string($val) || (is_string($val) && strpos($val, '=') !== 0)) {
            $dataCount++;
            $sampleData[$headers[$col] ?? $col] = $val;
        }
    }
    
    if ($dataCount >= 3) {
        echo "\nRow $testRow (sample):\n";
        foreach ($sampleData as $header => $value) {
            echo "  $header: $value\n";
        }
        $foundData = true;
    }
}

// Get info about other sheets
echo "\n\n=== OTHER SHEETS PREVIEW ===\n";
foreach ([1, 2, 3, 4] as $idx) {
    if ($spreadsheet->getSheetCount() > $idx) {
        $sheet = $spreadsheet->getSheet($idx);
        echo "\nSheet: " . $sheet->getTitle() . "\n";
        
        // Try to find headers
        for ($row = 1; $row <= 10; $row++) {
            $count = 0;
            for ($col = 'A'; $col <= 'J'; $col++) {
                if ($sheet->getCell($col . $row)->getValue()) $count++;
            }
            if ($count > 3) {
                echo "  Header row: $row\n";
                echo "  Columns: ";
                $cols = [];
                for ($col = 'A'; $col <= 'J'; $col++) {
                    $val = $sheet->getCell($col . $row)->getValue();
                    if ($val) $cols[] = $val;
                }
                echo implode(", ", array_slice($cols, 0, 5)) . "...\n";
                break;
            }
        }
    }
}

echo "\n\nDone!\n";
