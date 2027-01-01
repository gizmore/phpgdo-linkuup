<?php
declare(strict_types=1);
// CLI only. Render the real shell against fixtures, without HTTP, database or credentials.
namespace GDO\Core {
    if (PHP_SAPI !== 'cli') exit;
    class Method {}
    class GDO_Module {
        public static function instance(): static {return new static();}
    }
    class GDT {const RENDER_WEBSITE = 1;}
    class Application {
        public static int $MODE_DETECTED = GDT::RENDER_WEBSITE;
        public static bool $api = false;
        public static function instance(): self {return new self();}
        public function isAPI(): bool {return self::$api;}
        public function isWebserver(): bool {return true;}
    }
    class Website {
        public static function displayHead() {}
        public static function displayMeta() {}
        public static function displayLink() {}
    }
    class Javascript {public static function displayJavascripts() {}}
}
namespace GDO\Language {
    class Trans {public static string $ISO = 'de';}
}
namespace GDO\User {class GDO_User {}}
namespace GDO\Login\Method {class Form extends \GDO\Core\Method {}}
namespace GDO\Account\Method {class AllSettings extends \GDO\Core\Method {}}
namespace GDO\UI {
    class GDT_Page {
        public string $html = '';
        public function renderTitle(): string {return 'LinkUUp';}
        public function leftBar(): self {return $this;}
        public function rightBar(): self {return $this;}
        public function topBar(): self {return $this;}
        public function bottomBar(): self {return $this;}
        public function topResponse(): self {return $this;}
        public function addClass(string $class): self {return $this;}
        public function getFields(): array {return [];}
        public function renderHTML(): string {return '';}
    }
    class GDT_Loading extends GDT_Page {public static function make(): self {return new self();}}
    class GDT_Redirect {
        public static array $targets = [];
        public static function to(string $href): void {self::$targets[] = $href;}
    }
}
namespace GDO\LinkUUp {
    class StartPage {public static function render($method, $page) {return null;}}
}
namespace {
    use GDO\Core\Application;
    use GDO\LinkUUp\BackendLayout;
    use GDO\LinkUUp\Module_LinkUUp;
    use GDO\UI\GDT_Redirect;
    const GDO_LUP_REVIEW_APP_URL = 'https://app.example.test/base/';
    function href(string $module, string $method): string {return "/$module/$method";}
    function t(string $key): string {
        $labels = require dirname(__DIR__).'/lang/linkuup_de.php';
        return $labels[$key] ?? $key;
    }
    function check(bool $ok, string $message): void {
        if (!$ok) throw new RuntimeException($message);
    }
    require dirname(__DIR__).'/BackendLayout.php';
    require dirname(__DIR__).'/Module_LinkUUp.php';
    function shell($method): string {
        global $me;
        $me = $method;
        $page = new \GDO\UI\GDT_Page();
        ob_start();
        require dirname(__DIR__).'/thm/lup/UI/tpl/page_html.php';
        return ob_get_clean();
    }
    $account = shell(new \GDO\Account\Method\AllSettings());
    $login = shell(new \GDO\Login\Method\Form());
    check(substr_count($account, 'class="lup-drawer-return"') === 1, 'single app entry');
    check(str_contains($account, 'href="https://app.example.test/base/#!/account"'), 'settings return');
    check(str_contains($login, 'href="https://app.example.test/base/"'), 'public return');
    check(str_contains($login, 'Zurück zur App'), 'localised return');
    check(!BackendLayout::supports(null), 'no active method');
    Application::$MODE_DETECTED = 2;
    check(!BackendLayout::supports(new \GDO\Login\Method\Form()), 'no shell for data responses');
    foreach (['javascript:void(0)', '//example.test', 'http://example.test/', 'https://example.test/?x=1',
        'https://name@example.test/', 'https://example.test/#other', ''] as $unsafe) {
        check(BackendLayout::appReturnUrl($unsafe, true) === null, 'invalid app base');
    }
    check(BackendLayout::appReturnUrl('http://127.0.0.1:8000', false) === 'http://127.0.0.1:8000/', 'local preview');
    Application::$api = true;
    Module_LinkUUp::instance()->hookUserLoggedOut(new \GDO\User\GDO_User());
    check(GDT_Redirect::$targets === [], 'JSON logout has no redirect');
    Application::$api = false;
    Application::$MODE_DETECTED = \GDO\Core\GDT::RENDER_WEBSITE;
    Module_LinkUUp::instance()->hookUserLoggedOut(new \GDO\User\GDO_User());
    check(GDT_Redirect::$targets === ['/Login/Form'], 'website logout goes directly to public login');
    echo "OK session shell, website logout, API, configured return URLs\n";
}
