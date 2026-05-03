<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class OrderService
{
    /**
     * @param  array<int, array{product_id: int|string, quantity: int|string}>  $items
     */
    public function createOrder(User $user, array $items): Order
    {
        return DB::transaction(function () use ($user, $items) {
            $totalPrice = 0.0;
            $lines = [];

            foreach ($items as $line) {
                $productId = (int) $line['product_id'];
                $quantity = (int) $line['quantity'];

                $product = Product::query()->whereKey($productId)->lockForUpdate()->first();

                if (! $product) {
                    throw new RuntimeException("Product with ID {$productId} not found.");
                }

                if ($product->stock < $quantity) {
                    throw new RuntimeException("Insufficient stock for \"{$product->name}\".");
                }

                $lineTotal = round((float) $product->price * $quantity, 2);
                $totalPrice += $lineTotal;

                $lines[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price' => (float) $product->price,
                ];
            }

            $order = Order::query()->create([
                'user_id' => $user->id,
                'total_price' => round($totalPrice, 2),
            ]);

            foreach ($lines as $line) {
                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $line['product']->id,
                    'quantity' => $line['quantity'],
                    'price' => $line['unit_price'],
                ]);

                $line['product']->decrement('stock', $line['quantity']);
            }

            return $order->load(['items.product']);
        });
    }
}
