<?php

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

$sheet = IOFactory::load('DELIVERY MONITORING 2025.xlsx')->getActiveSheet();

// Check rows 50-60 for actual data
echo "=== CHECKING ROWS 50-60 FOR ACTUAL DATA ===\n";
for ($row = 50; $row <= 60; $row++) {
    echo "\nRow $row:\n";
    $cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V'];
    $hasData = false;
    foreach ($cols as $col) {
        $value = $sheet->getCell($col . $row)->getValue();
        if ($value !== null && $value !== '' && strpos($value, '=') !== 0) {
            echo "  $col: $value\n";
            $hasData = true;
        }
    }
    if (!$hasData) {
        echo "  (empty or only formulas)\n";
    }
}
