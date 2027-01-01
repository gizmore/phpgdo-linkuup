<?php
declare(strict_types=1);
namespace GDO\LinkUUp;

use GDO\Core\Application;
use GDO\Core\GDT;
use GDO\Core\Method;

/** Presentation scope for full LinkUUp user-facing backend pages only. */
final class BackendLayout
{
    public static function supports(?Method $method): bool
    {
        // Pages without an active method and service responses have no drawer.
        return $method !== null && Application::$MODE_DETECTED === GDT::RENDER_WEBSITE;
    }

    /** The destination is site configuration, never a request parameter. */
    public static function appReturnUrl(string $base, bool $settings): ?string
    {
        if (!filter_var($base, FILTER_VALIDATE_URL)) return null;
        $parts = parse_url($base);
        if (!$parts || empty($parts['host']) ||
            array_intersect(['user', 'pass', 'query', 'fragment'], array_keys($parts))) return null;
        $local = in_array($parts['host'], ['127.0.0.1', 'localhost', '[::1]'], true);
        $scheme = strtolower($parts['scheme'] ?? '');
        if ($scheme !== 'https' && !($local && $scheme === 'http')) return null;
        return rtrim($base, '/') . ($settings ? '/#!/account' : '/');
    }
}
