<?php

ini_set('memory_limit', '1024M');
set_time_limit(300);

require __DIR__ . '/vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;

try {
    $file = 'MASTERFILE_2025.xls';
    
    echo "=== COMPREHENSIVE EXCEL ANALYSIS ===\n";
    echo "File: $file\n";
    echo "Size: " . number_format(filesize($file) / 1024 / 1024, 2) . " MB\n\n";
    
    // Load with read-only mode for better performance
    $reader = \PhpOffice\PhpSpreadsheet\IOFactory::createReader('Xls');
    $reader->setReadDataOnly(true);
    
    echo "Loading workbook...\n";
    $spreadsheet = $reader->load($file);
    
    // Get all sheet names
    echo "\n=== WORKBOOK STRUCTURE ===\n";
    $sheetNames = $spreadsheet->getSheetNames();
    echo "Total Sheets: " . count($sheetNames) . "\n";
    foreach ($sheetNames as $index => $sheetName) {
        echo "  Sheet " . ($index + 1) . ": $sheetName\n";
    }
    
    // Analyze each sheet
    foreach ($sheetNames as $sheetIndex => $sheetName) {
        echo "\n" . str_repeat("=", 80) . "\n";
        echo "SHEET: $sheetName\n";
        echo str_repeat("=", 80) . "\n";
        
        $spreadsheet->setActiveSheetIndex($sheetIndex);
        $worksheet = $spreadsheet->getActiveSheet();
        
        $highestRow = $worksheet->getHighestRow();
        $highestColumn = $worksheet->getHighestColumn();
        
        echo "Dimensions: $highestRow rows x $highestColumn columns\n\n";
        
        // Get headers (row 1)
        echo "--- HEADERS (Row 1) ---\n";
        $headers = [];
        for ($col = 'A'; $col <= $highestColumn; $col++) {
            $value = $worksheet->getCell($col . '1')->getValue();
            if (!empty(trim($value ?? ''))) {
                $headers[$col] = $value;
                echo "$col: $value\n";
            }
        }
        
        // Sample first 3 data rows
        echo "\n--- SAMPLE DATA (First 3 Rows) ---\n";
        for ($row = 2; $row <= min(4, $highestRow); $row++) {
            echo "\nRow $row:\n";
            foreach ($headers as $col => $header) {
                $cell = $worksheet->getCell($col . $row);
                $value = $cell->getValue();
                
                // Check if it's a formula
                if (is_string($value) && strpos($value, '=') === 0) {
                    try {
                        $calculatedValue = $cell->getCalculatedValue();
                        echo "  $header [$col]: [FORMULA] Calculated: $calculatedValue\n";
                    } catch (\Exception $e) {
                        echo "  $header [$col]: [FORMULA] $value (Error: {$e->getMessage()})\n";
                    }
                } else {
                    $displayValue = strlen($value ?? '') > 80 ? substr($value, 0, 80) . '...' : $value;
                    echo "  $header [$col]: $displayValue\n";
                }
            }
        }
        
        // Count non-empty rows
        echo "\n--- DATA STATISTICS ---\n";
        $nonEmptyRows = 0;
        $sampleSize = min(1000, $highestRow); // Check first 1000 rows
        
        for ($row = 2; $row <= $sampleSize; $row++) {
            $hasData = false;
            foreach (array_keys($headers) as $col) {
                $value = $worksheet->getCell($col . $row)->getValue();
                if (!empty(trim($value ?? ''))) {
                    $hasData = true;
                    break;
                }
            }
            if ($hasData) $nonEmptyRows++;
        }
        
        echo "Non-empty rows (in first $sampleSize): $nonEmptyRows\n";
        echo "Estimated total data rows: ~" . ($nonEmptyRows * ($highestRow / $sampleSize)) . "\n";
        
        // Analyze column data types
        echo "\n--- COLUMN DATA TYPES ---\n";
        foreach ($headers as $col => $header) {
            $types = ['formula' => 0, 'number' => 0, 'text' => 0, 'empty' => 0];
            $sampleValues = [];
            
            for ($row = 2; $row <= min(50, $highestRow); $row++) {
                $value = $worksheet->getCell($col . $row)->getValue();
                
                if (empty(trim($value ?? ''))) {
                    $types['empty']++;
                } elseif (is_string($value) && strpos($value, '=') === 0) {
                    $types['formula']++;
                } elseif (is_numeric($value)) {
                    $types['number']++;
                    if (count($sampleValues) < 3) $sampleValues[] = $value;
                } else {
                    $types['text']++;
                    if (count($sampleValues) < 3) {
                        $shortValue = strlen($value) > 40 ? substr($value, 0, 40) . '...' : $value;
                        $sampleValues[] = $shortValue;
                    }
                }
            }
            
            $dominant = array_keys($types, max($types))[0];
            $samples = implode(', ', $sampleValues);
            echo sprintf("  %-25s [%s] - %s (formula:%d num:%d text:%d empty:%d)\n", 
                $header, 
                $col, 
                strtoupper($dominant),
                $types['formula'],
                $types['number'],
                $types['text'],
                $types['empty']
            );
            if (!empty($samples)) {
                echo "    Samples: $samples\n";
            }
        }
        
        // Check for relationships/formulas to other sheets
        echo "\n--- SHEET REFERENCES ---\n";
        $referencedSheets = [];
        for ($row = 2; $row <= min(20, $highestRow); $row++) {
            foreach (array_keys($headers) as $col) {
                $value = $worksheet->getCell($col . $row)->getValue();
                if (is_string($value) && preg_match_all("/'?([A-Z0-9 ]+)'?!/", $value, $matches)) {
                    foreach ($matches[1] as $sheetRef) {
                        $referencedSheets[$sheetRef] = ($referencedSheets[$sheetRef] ?? 0) + 1;
                    }
                }
            }
        }
        
        if (!empty($referencedSheets)) {
            echo "This sheet references:\n";
            arsort($referencedSheets);
            foreach ($referencedSheets as $refSheet => $count) {
                echo "  - $refSheet ($count formula references)\n";
            }
        } else {
            echo "No external sheet references found\n";
        }
    }
    
    echo "\n" . str_repeat("=", 80) . "\n";
    echo "ANALYSIS COMPLETE\n";
    echo str_repeat("=", 80) . "\n";
    
} catch (\Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
    echo "Stack trace:\n" . $e->getTraceAsString() . "\n";
}
