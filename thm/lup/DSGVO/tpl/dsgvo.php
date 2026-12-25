<?php
namespace GDO\LinkUUp\thm\lup\DSGVO\tpl;

use GDO\LinkUUp\Module_LinkUUp;

// Only necessary cookies are set, so this is a short note that never covers or blocks the page.
Module_LinkUUp::instance()->addJS('js/lup-notice.js');
?>
<aside id="lup-notice" aria-label="<?=t('lup_notice_title')?>">
    <p><?=t('lup_notice_text')?> <a href="<?=href('Core', 'Privacy')?>"><?=t('lup_notice_more')?></a></p>
    <a class="lup-notice-ok" href="<?=href('DSGVO', 'Accept', '&_ref=' . urlencode((string)@$_SERVER['REQUEST_URI']))?>"><?=t('btn_lup_notice_ok')?></a>
</aside>
