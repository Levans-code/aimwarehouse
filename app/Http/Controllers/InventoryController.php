<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InventoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Query params: q (search), category, location_id, per_page, sort
        $perPage = request()->integer('per_page', 15);
        $q = request()->string('q', '')->__toString();
        $category = request()->string('category', '')->__toString();
        $locationId = request()->integer('location_id', 0);
        $sort = request()->string('sort', 'name');
        $direction = request()->string('direction', 'asc');

        $query = Inventory::with('location')
            ->search($q)
        ;

        if ($category) {
            $query->where('category', $category);
        }

        if ($locationId) {
            $query->where('location_id', $locationId);
        }

        $query->orderBy($sort, $direction);

        $paginated = $query->paginate($perPage)->withQueryString();

        // Transform paginated data to include computed attributes
        $paginated->through(function ($item) {
            return [
                'id' => $item->id,
                'sku' => $item->sku,
                'name' => $item->name,
                'description' => $item->description,
                'quantity' => $item->quantity,
                'allocated_quantity' => $item->allocated_quantity,
                'incoming_quantity' => $item->incoming_quantity,
                'available_quantity' => $item->available_quantity,
                'expected_quantity' => $item->expected_quantity,
                'min_stock_level' => $item->min_stock_level,
                'location_id' => $item->location_id,
                'category' => $item->category,
                'unit_price' => $item->unit_price,
                'location' => $item->location,
            ];
        });

        // Provide warehouse locations and available categories for the UI
        $locations = \App\Models\WarehouseLocation::orderBy('name')->get(['id', 'name']);
        $categories = Inventory::select('category')->distinct()->pluck('category')->filter()->values();

        // Recent imports for progress UI
        $recentImports = \App\Models\Import::orderBy('created_at', 'desc')->limit(10)->get();

        return Inertia::render('inventory', [
            'inventory' => $paginated,
            'locations' => $locations,
            'categories' => $categories,
            'recentImports' => $recentImports,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sku' => 'required|string|max:255|unique:inventories',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'quantity' => 'required|integer|min:0|max:1000000',
            'min_stock_level' => 'required|integer|min:0|max:1000000',
            'location_id' => 'required|integer|exists:warehouse_locations,id',
            'category' => 'nullable|string|max:255',
            'unit_price' => 'nullable|numeric|min:0|max:999999.99',
        ]);

        try {
            Inventory::create($validated);
            return redirect()->back()->with('success', 'Inventory item created successfully.');
        } catch (\Throwable $e) {
            Log::error('Failed to create inventory item', ['error' => $e->getMessage(), 'data' => $validated]);
            return redirect()->back()->with('error', 'Failed to create inventory item. Please try again.')->withInput();
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Inventory $inventory)
    {
        $validated = $request->validate([
            'sku' => 'required|string|max:255|unique:inventories,sku,' . $inventory->id,
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'quantity' => 'required|integer|min:0|max:1000000',
            'min_stock_level' => 'required|integer|min:0|max:1000000',
            'location_id' => 'required|integer|exists:warehouse_locations,id',
            'category' => 'nullable|string|max:255',
            'unit_price' => 'nullable|numeric|min:0|max:999999.99',
        ]);

        try {
            $inventory->update($validated);
            return redirect()->back()->with('success', 'Inventory item updated successfully.');
        } catch (\Throwable $e) {
            Log::error('Failed to update inventory item', ['id' => $inventory->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update inventory item. Please try again.')->withInput();
        }
    }

    /**
     * Export inventory to CSV
     */
    public function export()
    {
        $fileName = 'inventory_export_' . date('Ymd_His') . '.csv';

        $response = new StreamedResponse(function () {
            $handle = fopen('php://output', 'w');
            // header row
            fputcsv($handle, ['id', 'sku', 'name', 'description', 'quantity', 'min_stock_level', 'location_id', 'category', 'unit_price']);

            Inventory::with('location')->orderBy('id')->chunk(500, function ($items) use ($handle) {
                foreach ($items as $item) {
                    fputcsv($handle, [
                        $item->id,
                        $item->sku,
                        $item->name,
                        $item->description,
                        $item->quantity,
                        $item->min_stock_level,
                        $item->location_id,
                        $item->category,
                        $item->unit_price,
                    ]);
                }
            });

            fclose($handle);
        });

        $response->headers->set('Content-Type', 'text/csv');
        $response->headers->set('Content-Disposition', 'attachment; filename="' . $fileName . '"');

        return $response;
    }

    /**
     * Import inventory from CSV — creates or updates by SKU
     */
    public function import(Request $request)
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt,xls,xlsx', 'max:20480'], // 20MB max for Excel files
        ]);

        try {
            $file = $request->file('file');
            $path = $file->store('imports');
            $extension = strtolower($file->getClientOriginalExtension());

            // Create an import record so the UI can track progress
            $import = \App\Models\Import::create([
                'path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'created_by' => $request->user()?->id,
                'status' => 'pending',
            ]);

            // Dispatch appropriate job based on file type
            if (in_array($extension, ['xls', 'xlsx'])) {
                // Excel file - use comprehensive importer that handles all sheets
                \App\Jobs\ProcessExcelInventoryImport::dispatch(storage_path('app/' . $path), $import->id);
                Log::info('Excel import queued', ['import_id' => $import->id, 'file' => $file->getClientOriginalName()]);
            } else {
                // CSV file - use original CSV importer
                $notify = config('mail.from.address');
                \App\Jobs\ProcessInventoryImport::dispatch($path, $import->id, $notify);
                Log::info('CSV import queued', ['import_id' => $import->id, 'file' => $file->getClientOriginalName()]);
            }

            return back()->with('success', 'Import queued and will be processed in background');
        } catch (\Throwable $e) {
            Log::error('Failed to queue import', ['error' => $e->getMessage()]);
            return back()->with('error', 'Failed to upload file. Please try again.');
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Inventory $inventory)
    {
        try {
            $sku = $inventory->sku;
            $inventory->delete();
            Log::info('Inventory item deleted', ['sku' => $sku, 'id' => $inventory->id]);
            return redirect()->back()->with('success', 'Inventory item deleted successfully.');
        } catch (\Throwable $e) {
            Log::error('Failed to delete inventory item', ['id' => $inventory->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete inventory item. Please try again.');
        }
    }
}
