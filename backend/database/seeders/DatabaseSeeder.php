<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::factory()->create([
            'name' => 'Demo Cashier',
            'email' => 'cashier@minipos.com',
        ]);

        $products = [
            ['name' => 'Espresso', 'price' => 2.50, 'stock' => 100],
            ['name' => 'Cappuccino', 'price' => 3.80, 'stock' => 80],
            ['name' => 'Latte', 'price' => 4.20, 'stock' => 75],
            ['name' => 'Croissant', 'price' => 2.90, 'stock' => 40],
            ['name' => 'Sandwich', 'price' => 6.50, 'stock' => 30],
        ];

        foreach ($products as $row) {
            Product::query()->create($row);
        }
    }
}
