<?php
declare(strict_types=1);
namespace GDO\LinkUUp;

use GDO\Core\Method;
use GDO\Core\Website;
use GDO\DSGVO\GDT_DSGVOPanel;
use GDO\Language\Module_Language;
use GDO\Language\Trans;
use GDO\LinkUUp\Method\Welcome;
use GDO\UI\GDT_Link;
use GDO\UI\GDT_Page;
use GDO\User\GDO_User;

/**
 * The start page: one journey from the globe into a café, told while scrolling.
 *
 * It is a complete page with its own script and style, so it needs none of the shared backend files.
 * Everything it loads lives in www/start/, the texts are in lang/start_*.php.
 */
final class StartPage
{
	private const LANGUAGES = ['de' => 'Deutsch', 'en' => 'English', 'es' => 'Español', 'fr' => 'Français', 'it' => 'Italiano', 'ko' => '한국어'];

	/** The finished page, or null if the previous welcome page shall be shown. */
	public static function render(?Method $method, GDT_Page $page): ?string
	{
		$module = Module_LinkUUp::instance();
		if (!($method instanceof Welcome) || !$module->cfgStartPage()) return null;

		$folder = self::publish($module->filePath('www/start'), GDO_PATH . 'assets');
		if ($folder === null) return null;

		$user = GDO_User::current();
		$member = $user->isUser();
		$picture = 'www/start/medien/teilen-' . (Trans::$ISO === 'de' ? 'de' : 'en') . '.jpg';
		Website::addMeta(['language', Trans::$ISO, 'name']);
		Website::addMeta(['og:title', t('lup_start_title'), 'property']);
		Website::addMeta(['og:image', \GDO\Net\GDT_Url::absolute($module->wwwPath($picture)), 'property']);

		return $module->php('page/start.php', [
			'iso' => Trans::$ISO,
			'head' => Website::displayMeta() . Website::displayHead(),
			'files' => GDO_WEB_ROOT . "assets/{$folder}/",
			'app' => $module->cfgAppUrl(),
			'name' => $member ? $user->renderUserName() : null,
			'links' => $member ? self::links([...$page->rightBar()->getFields(), ...$page->leftBar()->getFields()]) : [],
			'languages' => array_intersect_key(self::LANGUAGES, Module_Language::instance()->cfgSupported()),
			'message' => trim($page->topResponse()->renderHTML()),
			'notice' => !$user->isAuthenticated() && self::hasNotice($page->bottomBar()->getFields()),
		]);
	}

	/**
	 * Copies the files to assets/ once and returns the name of the new folder, or null if that is impossible.
	 *
	 * With "module_assets" switched off the file server refuses scripts, styles and data below GDO/, while
	 * assets/ is served by the web server itself. That also keeps PHP out of the two large city files.
	 * The name follows the files: after a change everything gets a new address at once, so a browser never
	 * mixes old and new files. "Clear cache" empties assets/, the next visit simply copies again.
	 */
	public static function publish(string $from, string $assets): ?string
	{
		if (!is_dir($from)) return null;
		$files = [];
		foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($from, \FilesystemIterator::SKIP_DOTS)) as $file)
		{
			if ($file->getExtension() === 'md') continue;
			# Code counts by its content, for a copy may keep size and time. The large pictures count by size and time.
			$code = in_array($file->getExtension(), ['css', 'html', 'js', 'json'], true);
			$files[substr($file->getPathname(), strlen($from) + 1)] = $code ? hash_file('xxh3', $file->getPathname()) : $file->getSize() . '-' . $file->getMTime();
		}
		ksort($files);
		$name = 'lup-start-' . substr(md5(json_encode($files, JSON_THROW_ON_ERROR)), 0, 12);
		if (is_dir("$assets/$name")) return $name;

		# Fill a private folder first, then rename it. Visitors never see a half finished copy.
		$temp = "$assets/$name-" . bin2hex(random_bytes(4));
		$done = true;
		foreach (array_keys($files) as $file)
		{
			$dir = dirname("$temp/$file");
			if ((!is_dir($dir) && !@mkdir($dir, GDO_CHMOD, true)) || !@copy("$from/$file", "$temp/$file"))
			{
				$done = false;
				break;
			}
		}
		if (!$done || !@rename($temp, "$assets/$name")) self::discard($temp);
		return is_dir("$assets/$name") ? $name : null;
	}

	/**
	 * What the modules offer signed-in people in the side bars: profile, friends, orders, admin area, logout.
	 *
	 * @return array<string, string> address => label
	 */
	public static function links(array $fields): array
	{
		$links = [];
		foreach ($fields as $gdt)
		{
			if ($gdt instanceof GDT_Link)
			{
				if (isset($gdt->href) && $gdt->href !== href('LinkUUp', 'Welcome'))
				{
					$links[$gdt->href] = trim(strip_tags($gdt->renderText()), " \n\r\t[]");
				}
			}
			elseif (method_exists($gdt, 'getFields'))
			{
				$links += self::links($gdt->getFields());
			}
		}
		return array_filter($links, 'strlen');
	}

	private static function hasNotice(array $fields): bool
	{
		foreach ($fields as $gdt)
		{
			if ($gdt instanceof GDT_DSGVOPanel) return true;
		}
		return false;
	}

	/** Removes an unfinished copy of this class, nothing else. */
	private static function discard(string $temp): void
	{
		if (!is_dir($temp)) return;
		foreach (new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($temp, \FilesystemIterator::SKIP_DOTS), \RecursiveIteratorIterator::CHILD_FIRST) as $file)
		{
			$file->isDir() ? @rmdir($file->getPathname()) : @unlink($file->getPathname());
		}
		@rmdir($temp);
	}
}
