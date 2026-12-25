<?php
namespace GDO\LinkUUp\tpl\page;

/**
 * The start page, one complete document. See StartPage.php.
 *
 * Scrolling is the timeline: every element below is placed by www/start/start.js. Without script or
 * with reduced motion the same texts and links stay readable, the journey is only a picture then.
 *
 * @var string $iso current language
 * @var string $head icons and meta tags of the site
 * @var string $files address of the published files, see StartPage::publish()
 * @var string $app address of the LinkUUp app
 * @var ?string $name escaped name of the signed-in person, null for guests
 * @var array<string, string> $links address => label, only for signed-in people
 * @var array<string, string> $languages code => name
 * @var string $message notes left by the last action, for example after logging out
 * @var bool $notice show the cookie notice?
 */
$l = static fn(string $key, ?array $args = null): string => (string)t("lup_start_$key", $args);
$z = static fn(string $icon): string => '<svg class="z" aria-hidden="true"><use href="#z-' . $icon . '"/></svg>';
$i = static fn(string $icon): string => '<i class="material-icons" aria-hidden="true">' . $icon . '</i>';
$m = $files . 'medien/';

// Where a chapter or feature lives in the journey, measured in screen heights.
$chapters = ['discover' => '4.9', 'chat' => '9.05', 'meet' => '11.65', 'order' => '12.66', 'shout' => '14.28', 'features' => '#funktionen'];
$features = [
	'places' => ['4.9', 'stadt'], 'chat' => ['9.05', 'chat'], 'people' => ['10.4', 'leute'], 'friends' => ['10.4', 'nachrichten'], 'five' => ['11.65', 'highfive'],
	'voices' => ['13.65', 'stimmen'], 'profile' => ['11.6', 'profil'], 'shout' => ['15.4', 'shout'], 'order' => ['12.66', 'bestellen'],
];
$kinds = ['bars' => 'local_bar', 'culture' => 'theater_comedy', 'food' => 'restaurant', 'campus' => 'school', 'sport' => 'sports_soccer', 'clubs' => 'nightlife', 'outdoor' => 'park', 'cafes' => 'local_cafe'];
$legal = ['terms' => href('Register', 'TOS'), 'privacy' => href('Core', 'Privacy'), 'imprint' => href('Core', 'Impressum'), 'licenses' => href('Licenses', 'All')];
$photo = static fn(string $image): string => 'src="' . $m . 'schau-' . $image . '.webp" width="900" height="1125" alt="" loading="lazy" decoding="async"';
$account = $name === null ? $l('login') : $l('account');
?>
<!DOCTYPE html>
<html lang="<?=$iso?>">
<head>
<meta charset="utf-8">
<title><?=$l('title')?></title>
<?=$head?>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#9ccbff">
<link rel="preload" href="<?=$files?>schrift/ubuntu.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?=$files?>start.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="sprung" href="#funktionen"><?=$l('skip')?></a>
<header class="kopf">
  <button type="button" class="rund glas" id="knopf-menue" aria-label="<?=$l('menu_open')?>" aria-haspopup="dialog" aria-expanded="false" aria-controls="menue"><?=$z('menue')?></button>
  <a class="marke" href="#start" aria-label="<?=$l('to_top')?>">link<b>UU</b>p</a>
  <nav class="kapitel glas" aria-label="<?=$l('chapters')?>"><?php foreach ($chapters as $key => $goal): ?><button type="button" data-ziel="<?=$goal?>"><?=$l("chapter_$key")?></button><?php endforeach; ?></nav>
  <span class="dock" aria-hidden="true"></span>
  <button type="button" class="rund glas<?=$name === null ? '' : ' da'?>" id="knopf-konto" aria-label="<?=$l('account_open')?>" aria-haspopup="dialog" aria-expanded="false" aria-controls="konto"><?=$z('konto')?></button>
</header>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="z-menue" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h11M4 17h16"/></symbol><symbol id="z-konto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></symbol><symbol id="z-haus" viewBox="0 0 24 24"><path fill="currentColor" d="M10 19.5v-5.2h4v5.2h4.6v-7.6h2.7L12 3.4 2.700 11.900h2.700v7.600z"/></symbol><symbol id="z-pfeil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></symbol><symbol id="z-app" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM16 8l-3 5-5 3 3-5Z"/></symbol><symbol id="z-welt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></symbol><symbol id="z-zu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></symbol><symbol id="z-freunde" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4"/></symbol><symbol id="z-post" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H9l-5 4Z"/></symbol><symbol id="z-galerie" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h18v18H3Z M3 16l5-5 4 4 3-3 6 6 M8 7h.01"/></symbol><symbol id="z-news" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16v18H4Z M8 7h8 M8 11h8 M8 15h5"/></symbol><symbol id="z-credits" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h17v14H3Z M3 6V4h14 M15 11h6v5h-6Z"/></symbol><symbol id="z-betrieb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h7v18H4Z M14 3h6v18h-6 M6 7h3 M6 11h3 M16 7h2 M16 11h2"/></symbol><symbol id="z-einst" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2"/></symbol></svg>
<?php if ($message !== '' || $notice): ?>
<div class="hinweise">
<?php if ($message !== ''): ?>
  <div class="meldung" role="status"><?=$message?></div>
<?php endif; if ($notice): ?>
  <aside class="keks" aria-label="<?=$l('notice')?>" data-nochmal="<?=$l('notice_retry')?>"><p><?=$l('notice_text')?> <a href="<?=$legal['privacy']?>"><?=$l('notice_more')?></a></p><a class="ok" href="<?=href('DSGVO', 'Accept', '&_ref=' . urlencode(GDO_WEB_ROOT))?>"><?=$l('notice_ok')?></a></aside>
<?php endif; ?>
</div>
<?php endif; ?>

<!-- One single element: large button, GPS companion and button again -->
<a class="begleiter" href="<?=$app?>" aria-label="<?=$l('open_app')?>">
  <svg aria-hidden="true" focusable="false" viewBox="-160 -60 320 120"><defs><linearGradient id="knopffarbe" x1="0" y1="0" x2="1" y2="1"><stop offset="0"/><stop offset="1"/></linearGradient><linearGradient id="nadelfarbe" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b3a0ff"/><stop offset="1" stop-color="#45bbeb"/></linearGradient></defs><path class="form" fill="url(#knopffarbe)"/><circle class="auge" r="0" fill="#171b35"/></svg>
  <span class="beine" aria-hidden="true"><i></i><i></i></span>
  <span class="schrift" aria-hidden="true"><svg class="nadel" viewBox="0 0 200 265"><path fill="url(#nadelfarbe)" d="M100 10C50 10 10 50 10 100c0 68 90 155 90 155s90-87 90-155c0-50-40-90-90-90Z"/><circle cx="100" cy="98" r="37" fill="#141b38"/></svg><?=$l('open_app')?></span>
</a>

<main id="start">
<section class="reise" aria-label="<?=$l('journey')?>">
  <div class="buehne">
    <canvas class="bild" aria-hidden="true"></canvas>
    <div class="lichter" aria-hidden="true" data-worte="<?=$l('visited')?>"></div>
    <div class="geraet" data-geraet="app" inert><iframe title="<?=$l('demo_chat')?>" src="about:blank" data-src="<?=$files?>app/app.html" tabindex="-1" scrolling="no"></iframe><i class="glanz"></i></div>
    <div class="geraet" data-geraet="karte" inert><iframe title="<?=$l('demo_order')?>" src="about:blank" data-src="<?=$files?>app/karte.html" tabindex="-1" scrolling="no"></iframe><i class="glanz"></i></div>
    <img class="daumen" src="<?=$m?>daumen.webp" width="644" height="1282" alt="" aria-hidden="true" decoding="async">
    <div class="tasten"><button type="button" data-taste="hallo" aria-label="<?=$l('tap_hello')?>"></button><button type="button" data-taste="annehmen" aria-label="<?=$l('tap_accept')?>"></button><button type="button" data-taste="ablehnen" aria-label="<?=$l('tap_later')?>"></button><input type="range" min=".1" max="1" step=".05" value=".5" data-taste="radius" aria-label="<?=$l('tap_radius')?>"></div>
    <div class="schleier" aria-hidden="true"></div>

    <div class="texte">
      <div class="wort held" data-wort="held"><h1><?=$l('hero')?></h1><p><?=$l('hero_text')?></p><span class="knopfplatz" aria-hidden="true"></span></div>
      <ol class="wort gruende" data-wort="gruende"><li><?=$l('reason_1')?></li><li><?=$l('reason_2')?></li><li><?=$l('reason_3')?></li></ol>
      <div class="wort" data-wort="stadt"><h2><?=$l('city')?></h2></div>
      <div class="wort" data-wort="tuer"><h2><?=$l('door')?></h2><p class="dabei"><span class="koepfe"><?php foreach ([2, 3, 4] as $face): ?><img src="<?=$files?>app/bild/<?=$face?>.webp" alt="" width="40" height="40"><?php endforeach; ?></span><?=$l('door_text')?></p></div>
      <div class="wort" data-wort="cafe"><h2><?=$l('cafe')?></h2><p><?=$l('cafe_text')?></p></div>
      <div class="wort" data-wort="chat"><h2><?=$l('chat')?></h2><p><?=$l('chat_text')?></p></div>
      <div class="wort" data-wort="anfrage"><h2><?=$l('request')?></h2><p><?=$l('request_text')?></p></div>
      <div class="wort" data-wort="five"><h2><?=$l('meet')?></h2><p class="siegel"><?=$i('verified')?><?=$l('meet_text')?></p></div>
      <div class="wort" data-wort="bestellen"><h2><?=$l('order')?></h2><p><?=$l('order_text')?> <b class="bald"><?=$l('soon')?></b></p></div>
      <div class="wort" data-wort="stimme"><h2><?=$l('voice')?></h2><p><?=$l('voice_text')?></p></div>
      <div class="wort" data-wort="shout"><h2><?=$l('shout')?></h2><p><?=$l('shout_text')?></p></div>
      <div class="wort" data-wort="gruss"><h2><?=$l('greeting')?></h2><p><?=$l('greeting_text')?></p></div>
      <div class="wort held ende" data-wort="ende"><h2><?=$l('end')?></h2><span class="knopfplatz" aria-hidden="true"></span></div>
    </div>

    <div class="blasen" aria-hidden="true"><p><?=$l('bubble_1')?></p><p><?=$l('bubble_2')?></p><p><?=$l('bubble_3')?></p><p><?=$l('bubble_4')?></p><p>👋</p></div>
    <div class="haeuser" aria-hidden="true"></div>
    <div class="botschaft" aria-hidden="true"><img src="<?=$files?>app/bild/1.webp" alt="" width="44" height="44"><p><?=$l('greeting')?></p></div>
    <div class="arten"><ul aria-label="<?=$l('kinds')?>">
<?php foreach ($kinds as $key => $icon): ?>
      <li><?=$i($icon)?><?=$l("kind_$key")?></li>
<?php endforeach; ?>
    </ul></div>
    <button type="button" class="eintritt" inert><span><?=$i('forum')?><?=$l('enter')?></span></button>
  </div>
</section>

<section class="danach" id="funktionen">
  <h2><?=$l('features')?></h2>
  <p class="kurz"><?=$l('features_text')?></p>
  <div class="liste">
    <ul>
<?php foreach ($features as $key => [$goal, $image]): ?>
      <li><button type="button" data-ziel="<?=$goal?>" data-bild="<?=$image?>"><img <?=$photo($image)?>><b><?=$l("f_$key")?><?=$key === 'order' ? ' <i class="bald">' . $l('soon') . '</i>' : ''?></b><span><?=$l("f_{$key}_text")?></span></button></li>
<?php endforeach; ?>
    </ul>
    <figure aria-hidden="true"><?php foreach ($features as [, $image]): ?><img<?=$image === 'stadt' ? ' class="an"' : ''?> data-bild="<?=$image?>" <?=$photo($image)?>><?php endforeach; ?></figure>
  </div>
  <aside class="lokal"><div><h3><?=$l('owner')?></h3><p><a class="zeile" href="<?=href('LinkUUp', 'OperatorApply')?>"><?=$l('owner_link')?></a><?=$l('owner_text')?></p></div><div class="wege"><?php if ($name === null): ?><a href="<?=href('Login', 'Form')?>"><?=$l('login')?></a><?php else: ?><a href="<?=$app?>"><?=$l('open_app')?></a><?php endif; ?><button type="button" data-ziel="0"><?=$l('up')?><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></aside>
</section>
</main>

<footer class="fuss">
  <p class="marke" aria-hidden="true">link<b>UU</b>p</p>
  <nav class="recht" aria-label="<?=$l('legal')?>"><a href="<?=href('Contact', 'Form')?>"><?=$l('contact')?></a><?php foreach ($legal as $key => $href): ?><a href="<?=$href?>"><?=$l($key)?></a><?php endforeach; ?></nav>
  <p><?=$l('examples')?></p>
  <p><?=$l('sources')?></p>
</footer>
<button type="button" class="schatten" tabindex="-1" aria-hidden="true"></button>
<aside class="blatt" id="menue" role="dialog" aria-modal="true" aria-label="<?=$l('menu')?>" inert>
  <div class="oben"><p class="marke">link<b>UU</b>p</p><button type="button" class="rund zu" aria-label="<?=$l('menu_close')?>"><?=$z('zu')?></button></div>
  <button type="button" class="gast" data-konto><span class="kopfbild"><?=$z('konto')?></span><span><?php if ($name === null): ?><strong><?=$l('hello')?></strong><small><?=$l('hello_text')?></small><?php else: ?><strong><?=$name?></strong><small><?=$l('account')?></small><?php endif; ?></span><?=$z('pfeil')?></button>
  <nav aria-label="<?=$l('discover')?>"><h2><?=$l('discover')?></h2><a class="zeile" href="<?=$app?>"><?=$z('app')?><?=$l('open_app')?></a><a class="zeile" href="<?=href('News', 'NewsList')?>"><?=$z('news')?><?=$l('news')?></a><a class="zeile" href="<?=href('Gallery', 'GalleryList')?>"><?=$z('galerie')?><?=$l('galleries')?></a></nav>
  <nav aria-label="<?=$l('venue')?>"><h2><?=$l('venue')?></h2><a class="zeile" href="<?=href('LinkUUp', 'OperatorApply')?>"><?=$z('betrieb')?><?=$l('venue_apply')?></a><a class="zeile" href="<?=href('Contact', 'Form')?>"><?=$z('post')?><?=$l('contact')?></a>
  <details><summary class="zeile"><?=$z('welt')?><?=$l('language')?><span><?=$languages[$iso] ?? strtoupper($iso)?></span></summary><nav aria-label="<?=$l('language_choose')?>"><?php foreach ($languages as $code => $language): ?><a href="<?=href('Language', 'SwitchLang', '&_ref=' . urlencode(GDO_WEB_ROOT) . "&lang=$code&submit=1")?>" rel="nofollow" lang="<?=$code?>"<?=$code === $iso ? ' aria-current="true"' : ''?>><?=$language?></a><?php endforeach; ?></nav></details></nav>
  <nav class="recht" aria-label="<?=$l('legal')?>"><?php foreach ($legal as $key => $href): ?><a href="<?=$href?>"><?=$l($key)?></a><?php endforeach; ?></nav>
</aside>
<aside class="blatt fenster" id="konto" role="dialog" aria-modal="true" aria-label="<?=$account?>" inert>
  <button type="button" class="rund zu" aria-label="<?=$l('close')?>"><?=$z('zu')?></button>
  <svg class="nadel" viewBox="0 0 200 265" aria-hidden="true"><path fill="url(#nadelfarbe)" d="M100 10C50 10 10 50 10 100c0 68 90 155 90 155s90-87 90-155c0-50-40-90-90-90Z"/><circle cx="100" cy="98" r="37" fill="#141b38"/></svg>
<?php if ($name === null): ?>
  <h2><?=$l('login_title')?></h2><p><?=$l('login_text')?></p>
  <a class="knopf" href="<?=href('Login', 'Form')?>"><?=$l('login')?></a><a class="knopf still" href="<?=href('Register', 'Form')?>"><?=$l('register')?></a>
  <a class="leise" href="<?=href('Recovery', 'Form')?>"><?=$l('recovery')?></a>
<?php else: ?>
  <h2><?=$l('member', [$name])?></h2><p><?=$l('member_text')?></p>
  <a class="knopf" href="<?=$app?>"><?=$l('open_app')?></a>
  <nav class="mehr" aria-label="<?=$l('account')?>"><?php foreach ($links as $href => $label): ?><a class="zeile" href="<?=htmlspecialchars($href, ENT_QUOTES)?>"><?=$label?><?=$z('pfeil')?></a><?php endforeach; ?></nav>
<?php endif; ?>
</aside>
<script src="<?=$files?>helfer.js" defer></script>
<script src="<?=$files?>bild.js" defer></script>
<script src="<?=$files?>start.js" defer></script>
</body>
</html>
