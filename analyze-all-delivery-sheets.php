<?php

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Shared\Date;

$spreadsheet = IOFactory::load('DELIVERY MONITORING 2025.xlsx');

function displaySheetData($sheet, $sheetName) {
    echo "\n" . str_repeat("=", 80) . "\n";
    echo "SHEET: $sheetName\n";
    echo str_repeat("=", 80) . "\n";
    
    // Find header row
    $headerRow = null;
    for ($row = 1; $row <= 10; $row++) {
        $count = 0;
        for ($col = 'A'; $col <= 'Z'; $col++) {
            if ($sheet->getCell($col . $row)->getValue()) $count++;
        }
        if ($count > 5) {
            $headerRow = $row;
            break;
        }
    }
    
    if (!$headerRow) {
        echo "No header row found\n";
        return;
    }
    
    // Get headers
    $headers = [];
    for ($col = 'A'; $col <= 'Z'; $col++) {
        $value = $sheet->getCell($col . $headerRow)->getValue();
        if ($value) {
            $headers[$col] = $value;
        }
    }
    
    echo "\nHeaders:\n";
    foreach ($headers as $col => $header) {
        echo "  $col: $header\n";
    }
    
    // Find first data row with actual values
    $dataRow = null;
    for ($row = $headerRow + 1; $row <= $headerRow + 100; $row++) {
        $count = 0;
        for ($col = 'A'; $col <= 'Z'; $col++) {
            $value = $sheet->getCell($col . $row)->getValue();
            if ($value && (!is_string($value) || strpos($value, '=') !== 0)) {
                $count++;
            }
        }
        if ($count > 3) {
            $dataRow = $row;
            break;
        }
    }
    
    if (!$dataRow) {
        echo "\nNo data rows found\n";
        return;
    }
    
    // Show first 3 data rows
    echo "\nSample Data (first 3 rows):\n";
    for ($row = $dataRow; $row < $dataRow + 3; $row++) {
        echo "\n--- Row $row ---\n";
        foreach ($headers as $col => $header) {
            $value = $sheet->getCell($col . $row)->getValue();
            if ($value !== null && $value !== '') {
                if (is_string($value) && strpos($value, '=') === 0) {
                    try {
                        $calc = $sheet->getCell($col . $row)->getCalculatedValue();
                        echo "  $header: [CALC] $calc\n";
                    } catch (Exception $e) {
                        echo "  $header: [FORMULA]\n";
                    }
                } else {
                    // Check if it's a date
                    if (Date::isDateTime($sheet->getCell($col . $row))) {
                        $dateValue = Date::excelToDateTimeObject($value);
                        echo "  $header: " . $dateValue->format('Y-m-d') . "\n";
                    } else {
                        echo "  $header: $value\n";
                    }
                }
            }
        }
    }
}

// Display data from each sheet
foreach ($spreadsheet->getAllSheets() as $sheet) {
    displaySheetData($sheet, $sheet->getTitle());
}
