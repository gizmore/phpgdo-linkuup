<?php
namespace GDO\LinkUUp\thm\lup\UI\tpl;

// Keep all unrelated PHPGDO pages on their original theme.
global $me;
if (!\GDO\LinkUUp\BackendLayout::supports($me)) {
    require GDO_PATH . "GDO/Bootstrap5Theme/thm/bs5/UI/tpl/page_html.php";
    return;
}

// The start page is a complete page of its own.
if (null !== ($start = \GDO\LinkUUp\StartPage::render($me, $page))) {
    echo $start;
    return;
}

use GDO\Core\Javascript;
use GDO\Core\Website;
use GDO\Language\Trans;
use GDO\UI\GDT_Loading;
use GDO\UI\GDT_Page;

/** @var $page GDT_Page * */
$isAccountView = $me instanceof \GDO\Account\Method\AllSettings || $me instanceof \GDO\Account\Method\Settings;
$appReturn = \GDO\LinkUUp\BackendLayout::appReturnUrl(
    (string)\GDO\LinkUUp\Module_LinkUUp::instance()->cfgAppUrl(), $isAccountView
);
$isCreditsView = $me instanceof \GDO\PaymentCredits\Method\OrderCredits;
$prepareView = $isCreditsView || $me instanceof \GDO\Login\Method\Form ||
    $me instanceof \GDO\Register\Method\Form || $me instanceof \GDO\Recovery\Method\Form ||
    $isAccountView || $me instanceof \GDO\User\Method\Profile ||
    $me instanceof \GDO\LinkUUp\Method\OperatorApply;
?>
<!DOCTYPE html>
<html class="nojs lup-backend-ui" lang="<?=Trans::$ISO?>">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <title><?=$page->renderTitle()?></title>
    <script>
    // First paint and subsequent visits use the same choice. No account data.
    (() => {
        const root = document.documentElement;
        const team = root.classList.contains('lup-backend-ui');
        const legacyKey = team ? 'linkuup.backend.theme' : 'linkuup.app.theme';
        const shared = location.protocol === 'https:' &&
            ['app.www.linkuup.de', 'backend.www.linkuup.de'].includes(location.hostname);
        function read() {
            if (shared) {
                try {
                    const value = document.cookie.match(/(?:^|;\s*)linkuup_theme=(light|dark)(?:;|$)/);
                    if (value) return value[1];
                } catch {}
            }
            try {
                for (const key of ['linkuup.theme', legacyKey]) {
                    const value = localStorage.getItem(key);
                    if (value === 'light' || value === 'dark') return value;
                }
            } catch {}
            return null;
        }
        function save(value) {
            if (value !== 'light' && value !== 'dark') return;
            if (shared) {
                try {
                    document.cookie = 'linkuup_theme=' + value +
                        '; Domain=www.linkuup.de; Path=/; Max-Age=15552000; Secure; SameSite=Lax';
                } catch {}
            }
            try {
                localStorage.setItem('linkuup.theme', value);
                localStorage.setItem(legacyKey, value);
            } catch {}
        }
        window.LinkUUpTheme = {read, save};
        root.dataset[team ? 'lupTheme' : 'theme'] = read() || 'dark';
    })();
    </script>
    <style>
    html.lup-backend-ui {--lup-loading-bg:#0d1d35;--lup-loading-text:#e5f1fa;}
    html.lup-backend-ui[data-lup-theme="light"] {--lup-loading-bg:#f2f6fb;--lup-loading-text:#18314a;}
    html.lup-backend-ui,html.lup-backend-ui body {background:var(--lup-loading-bg);color:var(--lup-loading-text);}
    html.lup-view-pending #wrapper,html.lup-view-pending body > footer,html.lup-view-pending #gdt-loading {visibility:hidden;}
    html.lup-view-pending body::after {content:attr(data-view-loading);position:fixed;inset:0;display:grid;place-items:center;background:var(--lup-loading-bg);color:var(--lup-loading-text);font:14px Ubuntu,Arial,sans-serif;z-index:2000;}
    </style>
    <?php if ($prepareView): ?>
    <script>
    document.documentElement.classList.add('lup-view-pending');
    window.setTimeout(function(){document.documentElement.classList.remove('lup-view-pending');},4000);
    window.addEventListener('pageshow',function(event){if(event.persisted)document.documentElement.classList.remove('lup-view-pending');});
    </script>
    <?php endif; ?>
	<?=Website::displayHead()?>
	<?=Website::displayMeta()?>
	<?=Website::displayLink()?>
</head>
<body class="nojs lup-backend<?=$isCreditsView?' lup-credits-focused':''?>" data-view-loading="<?=Trans::$ISO==='de'?'Ansicht wird geladen …':'Loading …'?>">
<div class="d-flex" id="wrapper">
    <!-- Sidebar-->
    <aside class="border-end bg-body-tertiary" id="sidebar-wrapper" aria-label="<?=t('menu')?>">
        <ul id="leftnav" class="list-group list-group-flush">
            <?php if ($appReturn !== null): ?>
                <li class="list-group-item list-group-item-action">
                    <a class="lup-drawer-return" href="<?=htmlspecialchars($appReturn, ENT_QUOTES, 'UTF-8')?>"
                       referrerpolicy="no-referrer"><?=t('lup_back_to_app')?></a>
                </li>
            <?php endif; ?>
			<?php
			foreach ($page->leftBar()->getFields() as $gdt) : ?>
                <li class="list-group-item list-group-item-action"><?=$gdt->renderHTML()?></li>
			<?php
			endforeach; ?>
        </ul>
    </aside>
    <!-- Page content wrapper-->
    <div id="page-content-wrapper">
        <!-- Top navigation-->
        <nav class="navbar lup-shell-header">
            <div class="container-fluid">
                <button class="btn btn-primary" id="sidebarToggle" type="button" aria-controls="sidebar-wrapper" aria-label="<?=t('toggle_sidebar')?>"><span class="navbar-toggler-icon" aria-hidden="true"></span></button>
                <div class="navbar-brand"><?=$page->topBar()->renderHTML()?></div>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent"
                        aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarSupportedContent">
					<ul class="navbar-nav ms-auto mt-2 mt-lg-0">
						<?php
						foreach ($page->rightBar()->getFields() as $gdt) : ?>
                            <li class="nav-item"><span class="nav-link"><?=$gdt->renderHTML()?></span></li>
						<?php
						endforeach; ?>
                    </ul>
                </div>
            </div>
        </nav>
        <!-- topTabs -->
        <!-- Page content-->
        <main id="content-wrap" class="container-fluid" tabindex="-1">

			<?=$page->topResponse()->renderHTML()?>
			<?=$page->html?:''?>
        </main>
    </div>
</div>
<footer><?=$page->bottomBar()->addClass('gdt-footer')->renderHTML()?></footer>
<?=GDT_Loading::make()->renderHTML()?>
<?=Javascript::displayJavascripts()?>
</body>
</html>
