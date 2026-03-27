<?php

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$file = 'DELIVERY MONITORING 2025.xlsx';
$spreadsheet = IOFactory::load($file);
$sheet = $spreadsheet->getActiveSheet();

echo "=== DELIVERY MONITORING 2025.xlsx Structure ===\n\n";
echo "Sheet Name: " . $sheet->getTitle() . "\n\n";

$highestColumn = $sheet->getHighestColumn();
$highestRow = $sheet->getHighestRow();
echo "Total Rows: $highestRow\n";
echo "Total Columns: $highestColumn\n\n";

// Headers are in row 5
$headerRow = 5;
$headers = [];
echo "=== HEADERS (Row $headerRow) ===\n";
$colIndex = 0;
foreach (range('A', 'Z') as $col) {
    $value = $sheet->getCell($col . $headerRow)->getValue();
    if ($value) {
        $headers[$col] = $value;
        echo "$col: $value\n";
    }
    $colIndex++;
    if ($colIndex > 30) break; // Read first 30 columns
}

// Data starts at row 6
$dataStartRow = 6;
echo "\n=== SAMPLE DATA (First 5 records) ===\n";
for ($row = $dataStartRow; $row <= min($dataStartRow + 4, $highestRow); $row++) {
    echo "\n--- Row $row ---\n";
    $hasData = false;
    foreach ($headers as $col => $header) {
        $cellValue = $sheet->getCell($col . $row)->getValue();
        $calculatedValue = null;
        
        if ($cellValue !== null && $cellValue !== '') {
            // Show formula if present
            if (is_string($cellValue) && strpos($cellValue, '=') === 0) {
                try {
                    $calculatedValue = $sheet->getCell($col . $row)->getCalculatedValue();
                    echo "  $header: $cellValue → $calculatedValue\n";
                } catch (Exception $e) {
                    echo "  $header: $cellValue\n";
                }
            } else {
                echo "  $header: $cellValue\n";
            }
            $hasData = true;
        }
    }
    if (!$hasData) {
        echo "  (empty row)\n";
    }
}

echo "\n\n=== COLUMN SUMMARY ===\n";
foreach ($headers as $col => $header) {
    echo "\n$col: $header\n";
    $samples = [];
    $count = 0;
    for ($row = $dataStartRow; $row <= min($dataStartRow + 10, $highestRow); $row++) {
        $value = $sheet->getCell($col . $row)->getValue();
        if ($value !== null && $value !== '' && count($samples) < 2) {
            if (is_string($value) && strpos($value, '=') === 0) {
                try {
                    $calc = $sheet->getCell($col . $row)->getCalculatedValue();
                    $samples[] = "Formula → $calc";
                } catch (Exception $e) {
                    $samples[] = "Formula";
                }
            } else {
                $samples[] = $value;
            }
        }
        if ($value !== null && $value !== '') {
            $count++;
        }
    }
    if (!empty($samples)) {
        echo "  Examples: " . implode(", ", $samples) . "\n";
        echo "  (~$count non-empty values in first 10 rows)\n";
    } else {
        echo "  (no data)\n";
    }
}
