<?php

namespace App\Services;

use RuntimeException;

/** An error whose message is safe to show to the student. */
class AssistantException extends RuntimeException
{
    public function __construct(string $message, public int $status = 502)
    {
        parent::__construct($message);
    }
}
