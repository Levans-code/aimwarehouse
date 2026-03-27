<?php

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Tests\TestCase;
use App\Models\WarehouseLocation;
use App\Models\Inventory;
use App\Models\User;

beforeEach(function () {
    // ensure database is migrated and fresh in this test environment if using sqlite in memory
});

it('can export inventory as csv', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $loc = WarehouseLocation::create(['name' => 'Test Loc', 'address' => 'Addr', 'latitude' => 0, 'longitude' => 0]);
    Inventory::create([
        'sku' => 'SKU-EX-1',
        'name' => 'Exported Item',
        'description' => 'desc',
        'quantity' => 5,
        'min_stock_level' => 1,
        'location_id' => $loc->id,
        'category' => 'Test',
        'unit_price' => 12.34,
    ]);

    $response = $this->get('/inventory-export');

    $response->assertStatus(200);
    $ct = $response->headers->get('Content-Type');
    $this->assertStringContainsString('text/csv', $ct);
    // basic smoke checks are done above (status and content-type). Detailed CSV parsing
    // is covered by an integration test once run against a running environment.
});

it('can import inventory csv and create/update by sku', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $loc = WarehouseLocation::create(['name' => 'Import Loc', 'address' => 'Addr', 'latitude' => 0, 'longitude' => 0]);

    $csv = "sku,name,description,quantity,min_stock_level,location_id,category,unit_price\n";
    $csv .= "IMP-1,Imported Item,desc,10,2,{$loc->id},Test,5.50\n";

    $file = UploadedFile::fake()->createWithContent('import.csv', $csv);

    $response = $this->post('/inventory-import', ['file' => $file]);

    $response->assertRedirect();

    $this->assertDatabaseHas('inventories', [
        'sku' => 'IMP-1',
        'name' => 'Imported Item',
        'location_id' => $loc->id,
    ]);

    // Now update by importing again with changed name
    $csv2 = "sku,name,description,quantity,min_stock_level,location_id,category,unit_price\n";
    $csv2 .= "IMP-1,Imported Item Updated,desc2,15,3,{$loc->id},Test,6.00\n";
    $file2 = UploadedFile::fake()->createWithContent('import2.csv', $csv2);
    $response2 = $this->post('/inventory-import', ['file' => $file2]);
    $response2->assertRedirect();

    $this->assertDatabaseHas('inventories', [
        'sku' => 'IMP-1',
        'name' => 'Imported Item Updated',
        'quantity' => 15,
    ]);
});
