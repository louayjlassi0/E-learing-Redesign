<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * One simple notification used everywhere: stored for the bell icon and sent by email.
 * (Not queued, so no queue worker is needed. With MAIL_MAILER=log the emails are written to storage/logs/laravel.log.)
 */
class Notice extends Notification
{
    public function __construct(
        public string $title,
        public string $body,
        public string $url,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title)
            ->greeting('Hello ' . $notifiable->name . ',')
            ->line($this->body)
            ->action('Open in Stepwise', $this->url)
            ->line('You receive this email because of your activity on Stepwise.');
    }

    public function toArray(object $notifiable): array
    {
        return ['title' => $this->title, 'body' => $this->body, 'url' => $this->url];
    }
}
