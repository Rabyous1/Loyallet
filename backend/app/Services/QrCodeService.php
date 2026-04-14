<?php

namespace App\Services;

use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;

class QrCodeService
{
    public function pngBase64(string $payload): string
    {
        $writer = new PngWriter;
        $result = $writer->write(new QrCode($payload));

        return base64_encode($result->getString());
    }
}
