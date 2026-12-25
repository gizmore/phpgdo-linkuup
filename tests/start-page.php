<?php
declare(strict_types=1);
/**
 * Checks the start page without database: texts, publishing of the files and the finished page.
 * Run: php tests/start-page.php
 */
namespace GDO\UI {
	class GDT_Link { public string $href; public function __construct(string $href, private string $text) { $this->href = $href; } public function renderText(): string { return $this->text; } }
	class GDT_Menu { public function __construct(private array $fields) {} public function getFields(): array { return $this->fields; } }
}
namespace {
define('GDO_CHMOD', 0770);
define('GDO_WEB_ROOT', '/');
$root = dirname(__DIR__);
require "$root/StartPage.php";
use GDO\LinkUUp\StartPage;
use GDO\UI\GDT_Link;
use GDO\UI\GDT_Menu;

$n = 0;
function check(bool $ok, string $what): void { global $n; if (!$ok) throw new RuntimeException($what); $n++; }
function href(string $module, string $method, string $append = ''): string { return strtolower("/$module.$method.html") . ($append === '' ? '' : '?' . ltrim($append, '&')); }
function t(string $key, ?array $args = null): string { global $texts, $used; if (!isset($texts[$key])) throw new RuntimeException("Missing text: $key"); $used[$key] = true; return $args ? vsprintf($texts[$key], $args) : $texts[$key]; }
function page(array $vars): string { global $root; extract($vars); ob_start(); try { include "$root/tpl/page/start.php"; return ob_get_contents(); } finally { ob_end_clean(); } }
function all(string $dir): array { $r = []; foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS)) as $f) $r[] = substr($f->getPathname(), strlen($dir) + 1); sort($r); return $r; }

# Both languages say the same things
$german = require "$root/lang/start_de.php";
$english = require "$root/lang/start_en.php";
check(array_keys($german) === array_keys($english), 'German and English texts differ: ' . implode(', ', array_merge(array_diff_key($german, $english) ? array_keys(array_diff_key($german, $english)) : [], array_keys(array_diff_key($english, $german)))));
foreach ([$german, $english] as $list) check(count(explode('|', $list['lup_start_visited'])) === 7, 'Seven kinds of places need seven labels');

# The finished page, for a guest and for someone who is signed in
$own = "$root/www/start/";
$guest = ['head' => '', 'files' => '/assets/x/', 'app' => 'https://app.example/', 'name' => null, 'links' => [], 'languages' => ['de' => 'Deutsch', 'en' => 'English'], 'message' => '', 'notice' => true];
$used = [];
foreach (['de' => $german, 'en' => $english] as $iso => $texts)
{
	$html = page(['iso' => $iso] + $guest);
	check(str_contains($html, "<html lang=\"$iso\">") && str_contains($html, 'href="/login.form.html"') && str_contains($html, 'href="/register.form.html"'), 'A guest needs login and registration');
	check(is_file("{$own}medien/teilen-$iso.jpg") && array_slice(getimagesize("{$own}medien/teilen-$iso.jpg"), 0, 2) === [1200, 630], 'The picture for shared links is missing');
	check(str_contains($html, 'class="keks"') && !str_contains($html, 'class="meldung"') && !str_contains($html, 'class="mehr"'), 'A guest sees the cookie notice and nothing of an account');
	check(!preg_match('~localhost|127\.0\.0\.1|noindex~', $html), 'No test address may reach the page');
	preg_match_all('~/assets/x/([^"\s]+)~', $html, $files);
	foreach (array_unique($files[1]) as $file) check(is_file($own . $file), "Missing file: $file");
	check(preg_match_all('~\sid="([^"]+)"~', $html, $ids) && count($ids[1]) === count(array_unique($ids[1])), 'Every id may exist only once');

	$member = page(['iso' => $iso, 'name' => 'Lina', 'links' => ['/friends.html?a=1&b=2' => 'Friends', '/logout.html' => 'Logout'], 'message' => '<p>Saved</p>', 'notice' => false] + $guest);
	check(!str_contains($member, '/login.form.html') && !str_contains($member, 'class="keks"'), 'Someone signed in needs neither login nor notice');
	check(str_contains($member, 'Lina') && str_contains($member, 'href="/friends.html?a=1&amp;b=2"') && str_contains($member, 'href="/logout.html"') && str_contains($member, '<p>Saved</p>'), 'Name, account links and message belong on the page');
}
$own_keys = array_filter(array_keys($german), static fn(string $key): bool => str_starts_with($key, 'lup_start_') && $key !== 'lup_start_title');
check(!array_diff($own_keys, array_keys($used)), 'Unused texts: ' . implode(', ', array_diff($own_keys, array_keys($used))));

# Side bar entries of all modules, menus included, without the link to this page
$links = StartPage::links([new GDT_Link('/logout.html', 'Logout'), new GDT_Menu([new GDT_Link('/profile.html', '[Lina]'), new GDT_Link('/empty.html', ' ')]), new GDT_Link(href('LinkUUp', 'Welcome'), 'Home'), new stdClass()]);
check($links === ['/logout.html' => 'Logout', '/profile.html' => 'Lina'], 'Account links are wrong');

# Scripts only load files that exist, and never by a path relative to the page
$script = file_get_contents($own . 'start.js') . file_get_contents($own . 'helfer.js');
check(!preg_match('~fetch\([\'"`](?!/)~', $script) && !preg_match('~new Worker\([\'"`]~', $script), 'Files must be addressed relative to the script');
preg_match_all('~[\'`]medien/([a-z-]+\.(?:webp|json|bin))~', $script, $files);
foreach (array_unique($files[1]) as $file) check(is_file("{$own}medien/$file"), "Missing file: medien/$file");
foreach (['hoch', 'quer'] as $form)
{
	foreach (["stadt-$form.bin", "stadt-$form.json", "spuren-$form.json", "cafe-$form.webp", "handy-$form.webp", "tisch-$form.webp", "ersatz-erde-$form.webp", "ersatz-stadt-$form.webp", "ersatz-tuer-$form.webp"] as $file) check(is_file("{$own}medien/$file"), "Missing file: medien/$file");
	$city = json_decode(file_get_contents("{$own}medien/stadt-$form.json"), true, 32, JSON_THROW_ON_ERROR);
	$end = max($city['fluss'][0] + $city['fluss'][1], max(array_map(static fn(array $picture): int => $picture[1] + $picture[2], $city['bilder'])));
	check($end === filesize("{$own}medien/stadt-$form.bin"), "Directory and data of the city flight ($form) do not belong together");
}

# Publishing: complete, only once, new address after a change, nothing left behind on failure
$temp = sys_get_temp_dir() . '/lup-start-' . bin2hex(random_bytes(6));
mkdir("$temp/from/deep/er", 0770, true);
file_put_contents("$temp/from/a.js", 'a'); file_put_contents("$temp/from/deep/er/b.bin", 'b'); file_put_contents("$temp/from/NOTES.md", 'n');
try
{
	$first = StartPage::publish("$temp/from", "$temp/assets");
	check(is_string($first) && all("$temp/assets/$first") === ['a.js', 'deep/er/b.bin'], 'The copy must be complete and without notes');
	$before = filemtime("$temp/assets/$first/a.js"); touch("$temp/assets/$first/a.js", $before - 100); clearstatcache();
	check(StartPage::publish("$temp/from", "$temp/assets") === $first && filemtime("$temp/assets/$first/a.js") === $before - 100, 'A second visit must not copy again');
	file_put_contents("$temp/from/a.js", 'changed'); clearstatcache();
	$second = StartPage::publish("$temp/from", "$temp/assets");
	check(is_string($second) && $second !== $first && file_get_contents("$temp/assets/$second/a.js") === 'changed', 'A change needs a new address');
	$time = filemtime("$temp/from/a.js"); file_put_contents("$temp/from/a.js", 'CHANGED'); touch("$temp/from/a.js", $time); clearstatcache();
	$third = StartPage::publish("$temp/from", "$temp/assets");
	check(is_string($third) && $third !== $second && file_get_contents("$temp/assets/$third/a.js") === 'CHANGED', 'Changed code of the same size and time needs a new address too');
	check(count(glob("$temp/assets/*")) === 3, 'No half finished copy may stay');
	file_put_contents("$temp/blocked", '');
	check(StartPage::publish("$temp/from", "$temp/blocked") === null && StartPage::publish("$temp/missing", "$temp/assets") === null, 'Without a place to copy to, the previous page has to appear');
}
finally
{
	foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($temp, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f) $f->isDir() ? rmdir($f->getPathname()) : unlink($f->getPathname());
	rmdir($temp);
}
echo json_encode(['passed' => $n, 'scope' => 'start page: texts, files, guest and member view, publishing']), PHP_EOL;
}
