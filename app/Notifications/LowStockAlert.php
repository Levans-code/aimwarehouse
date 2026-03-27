<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class LowStockAlert extends Notification
{
    use Queueable;

    protected $items;

    public function __construct($items)
    {
        $this->items = $items;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $mail = (new MailMessage)
            ->subject('Low stock alert')
            ->greeting('Inventory low-stock report')
            ->line('The following items are at or below their minimum stock levels:');

        foreach ($this->items as $it) {
            $mail->line("{$it->sku} — {$it->name}: {$it->quantity} (min: {$it->min_stock_level}) — " . optional($it->location)->name);
        }

        $mail->line('Log into the dashboard to review and create purchase orders.');

        return $mail;
    }
}
