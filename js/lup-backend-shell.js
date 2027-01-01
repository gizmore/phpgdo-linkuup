/* One navigation controller for the whole LinkUUp backend. */
// The scoped LinkUUp layout supplies its marker before the first paint.
(() => {
    'use strict';
    if (!document.documentElement.classList.contains('lup-backend-ui')) return;
    // Keep the framework's real forms, field names, ACL controls and submit handlers.
    // Only their presentation changes; a non-JS page retains its original accordions.
    const enhanceAccountSettings = (content, de) => {
        if (!/\/account[.;](allsettings|settings)[.;]/i.test(location.pathname)) return;
        const blocks = [...content.querySelectorAll('.gdt-accordeon')].filter(el => el.querySelector('.accordion-collapse[id^="acc_"] form'));
        if (!blocks.length) return;
        const make = (tag, cls, text) => {
            const el = document.createElement(tag);
            if (cls) el.className = cls;
            if (text) el.textContent = text;
            return el;
        };
        const names = {
            LinkUUp:['Dein Profil','Your profile','user','Was dich ausmacht und wo du zu Hause bist.','What makes you you, and where you call home.'],
            AboutMe:['Über dich','About you','comment','Erzähl etwas von dir.','Tell people a little about yourself.'],
            User:['Konto & Sichtbarkeit','Account & visibility','shield-alt','Deine Kontodaten und die Sichtbarkeit deines Profils.','Your account details and who can see your profile.'],
            Birthday:['Geburtstag','Birthday','birthday-cake','Dein Geburtsdatum und wer dein Alter sehen darf.','Your date of birth and who can see your age.'],
            Friends:['Freunde','Friends','users','Bestimme, wer dich hinzufügen und deine Freunde sehen darf.','Choose who can add you and see your friends.'],
            Gallery:['Galerie','Gallery','images','Entscheide, wer deine Bilder sehen darf.','Choose who can see your photos.'],
            Contact:['Kontakt','Contact','address-book','Deine zusätzlichen Kontaktmöglichkeiten.','Your other ways to stay in touch.'],
            Country:['Herkunft & Wohnort','Home & origin','globe','Wo du lebst und woher du kommst.','Where you live and where you are from.'],
            Language:['Sprache','Language','language','LinkUUp in deiner Sprache.','LinkUUp in your language.'],
            Date:['Datum & Uhrzeit','Date & time','clock','Zeitzone und Anzeige deiner Aktivität.','Time zone and how your activity is displayed.']
        };
        const previous = blocks.find(el => el.querySelector('.gdt-error,.is-invalid')) || blocks.find(el => el.querySelector('.accordion-collapse.show'));
        const head = make('header','lup-settings-heading');
        head.append(make('span','lup-settings-eyebrow',de?'PERSÖNLICH EINSTELLEN':'MAKE IT YOURS'),make('h1','',de?'Dein Konto':'Your account'),make('p','',de?'Deine Angaben. Deine Sichtbarkeit. Dein LinkUUp.':'Your details. Your visibility. Your LinkUUp.'));
        const layout = make('div','lup-settings-layout');
        const nav = make('nav','lup-settings-nav');
        nav.setAttribute('aria-label',de?'Kontobereiche':'Account sections');
        const mobile = make('label','lup-settings-picker',de?'Bereich':'Section');
        const select = make('select');
        mobile.append(select);
        const panels = make('div','lup-settings-panels');
        const entries = blocks.map(block => {
            const panel = block.querySelector('.accordion-collapse');
            const key = panel.id.slice(4);
            const fallback = block.querySelector('.accordion-button')?.textContent.trim() || key;
            const config = names[key] || [fallback,fallback,'sliders-h','',''];
            const title = config[de?0:1];
            const button = make('button','lup-settings-tab');
            button.type = 'button'; button.setAttribute('aria-controls',panel.id);
            const icon = make('i','fas fa-'+config[2]); icon.setAttribute('aria-hidden','true');
            button.append(icon,make('span','',title));
            const option = make('option','',title); option.value = panel.id;
            block.classList.add('lup-settings-section');
            block.querySelector('.accordion-header').hidden = true;
            panel.classList.remove('collapse','collapsing'); panel.classList.add('show');
            panel.style.removeProperty('height');
            const formHead = block.querySelector('.card-header');
            const heading = formHead.querySelector('.card-title');
            heading.textContent = title; heading.id = panel.id+'-title';
            panel.setAttribute('role','region'); panel.setAttribute('aria-labelledby',heading.id);
            if (config[de?3:4]) formHead.append(make('p','lup-settings-description',config[de?3:4]));
            const mark = make('span','lup-settings-mark');
            const markIcon = icon.cloneNode(true); mark.append(markIcon); formHead.prepend(mark);
            block.querySelectorAll('.gdt-form-fields > *').forEach(field => {
                if (field.querySelector('textarea,[name="lup_status"],[name="lup_profile_outside_visible"],.editormd')) field.classList.add('lup-field-wide');
                const controls = [...field.querySelectorAll('input:not([type=hidden]),select,textarea')];
                if (controls.length && controls.every(el=>el.disabled)) field.classList.add('lup-field-readonly');
            });
            // GDT_Submit dispatches by name/presence; its value is only the translated label.
            block.querySelectorAll('input[type="submit"]').forEach(submit => {
                submit.value = de ? 'Änderungen speichern' : 'Save changes';
            });
            return {key,block,panel,button,option};
        }).sort((a,b) => {
            const rank=key=>{const i=Object.keys(names).indexOf(key);return i<0?99:i;};
            return rank(a.key)-rank(b.key);
        });
        const choose = (id, updateHash = false, scrollToSection = false) => {
            const active = entries.find(entry=>entry.panel.id===id) || entries[0];
            entries.forEach(entry=>{
                entry.block.hidden = entry!==active;
                entry.button.setAttribute('aria-pressed',String(entry===active));
            });
            select.value=active.panel.id;
            if (updateHash) history.replaceState(history.state,'','#'+active.panel.id);
            // Editors/autocompletes keep their original instances; notify resize after reveal.
            requestAnimationFrame(()=>{
                window.dispatchEvent(new Event('resize'));
                const top = active.block.getBoundingClientRect().top;
                if (scrollToSection && (top < 0 || top > window.innerHeight - 130)) {
                    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                    window.scrollTo({top:Math.max(0,top + window.scrollY - 20),behavior:reduced?'instant':'smooth'});
                }
            });
        };
        entries.forEach(entry=>{
            nav.append(entry.button); select.append(entry.option); panels.append(entry.block);
            entry.button.addEventListener('click',()=>choose(entry.panel.id,true,true));
        });
        select.addEventListener('change',()=>choose(select.value,true,true));
        window.addEventListener('hashchange',()=>choose(location.hash.slice(1)));
        const intro = [...content.children].find(el=>el.matches('.gdt-panel:not(.gdt-accordeon)') && !el.querySelector('form,.gdt-error,.alert-danger'));
        if (intro) intro.hidden = true;
        const bar = content.querySelector('.lup-section-nav');
        if (bar) {
            const wrapper = bar.closest('.card');
            const tools = make('details','lup-settings-tools');
            tools.open = false;
            tools.append(make('summary','',de?'Weitere Kontoaktionen':'More account actions'),bar);
            content.append(tools);
            if (wrapper && !wrapper.textContent.trim() && !wrapper.querySelector('input,select,textarea,img,form')) wrapper.remove();
            if (de) bar.querySelectorAll('a').forEach(link => {
                const text = link.textContent.trim();
                if (text==='Delete Account') {
                    [...link.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).forEach(node=>node.remove());
                    link.append(document.createTextNode('Konto löschen'));
                }
            });
        }
        layout.append(nav,panels);
        content.prepend(head,mobile,layout);
        content.classList.add('lup-account-settings');
        choose(blocks.find(el=>el.querySelector('.gdt-error,.is-invalid'))?.querySelector('.accordion-collapse')?.id || location.hash.slice(1) || previous?.querySelector('.accordion-collapse')?.id);
        // Fix missing/technical labels locally, without changing API fields or ACL values.
        const fieldLabels = de ? {lup_profile_outside_visible:'Profil auch außerhalb einer Location zeigen',lup_state:'Bundesland / Region',lup_city:'Wohnort',age_visible:'Wer darf dein Alter sehen?',activity_accuracy:'Genauigkeit der Aktivitätsanzeige',gallery_acl:'Wer darf deine Galerie sehen?'} : {lup_profile_outside_visible:'Show profile outside a location',lup_state:'State / region',lup_city:'City'};
        Object.entries(fieldLabels).forEach(([id,text])=>{
            const label = content.querySelector('label[for="'+id+'"]');
            if (!label) return;
            [...label.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).forEach(node=>node.remove());
            label.prepend(document.createTextNode(text));
        });
    };
    const enhanceEditors = (content) => {
        // The legacy Markdown editor starts split in half, even on a phone.
        // Use its own preview toggle once; editing and the optional preview remain intact.
        content.querySelectorAll('.wysiwyg.gdt-editor-markdown').forEach(editor => {
            const adaptEditor = () => {
                const toggle = editor.querySelector('.editormd-toolbar .fa-eye-slash[name="watch"]');
                if (!toggle) return;
                const cm = editor.querySelector('.CodeMirror')?.CodeMirror;
                if (/\/friends[.;]request[.;]/i.test(location.pathname)) {
                    if (!cm) return;
                    cm.setOption('lineNumbers', false);
                }
                observer.disconnect();
                requestAnimationFrame(() => {
                    const link = toggle.closest('a');
                    const event = window.editormd?.mouseOrTouch('click', 'touchend') || 'click';
                    link?.dispatchEvent(new Event(event, {bubbles:true, cancelable:true}));
                    if (/\/friends[.;]request[.;]/i.test(location.pathname) && cm) {
                        cm.getWrapperElement().style.marginTop = (editor.querySelector('.editormd-toolbar').offsetHeight + 1) + 'px';
                        cm.refresh();
                    }
                });
            };
            const observer = new MutationObserver(adaptEditor);
            observer.observe(editor,{childList:true,subtree:true});
            adaptEditor();
        });
    };
    const enhanceCredits = (content, de) => {
        if (!/\/paymentcredits[.;]ordercredits[.;]/i.test(location.pathname)) return;
        const field=content.querySelector('input[name="co_credits"]');
        const form=field?.closest('.gdt-form');
        let pricing;
        try {pricing=JSON.parse(document.querySelector('meta[name="lup-credits-pricing"]')?.content || 'null');} catch {return;}
        if (!form || !pricing || !Number.isFinite(pricing.unitPrice) || pricing.unitPrice<=0 || !Number.isSafeInteger(pricing.minCredits) || pricing.minCredits<1) return;
        const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
        let money;
        try {money=new Intl.NumberFormat(de?'de-DE':'en-GB',{style:'currency',currency:pricing.currency});} catch {return;}
        const number=new Intl.NumberFormat(de?'de-DE':'en-GB');
        const hero=make('header','lup-credits-hero');
        const intro=make('div','lup-credits-intro');
        intro.append(make('span','lup-credits-eyebrow','LINKUUP CREDITS'),make('h1','',de?'Mehr Nähe. Mehr Möglichkeiten.':'Closer places. More possibilities.'),make('p','',de?'Setze deine Credits dort ein, wo du mehr erreichen möchtest: für zusätzliche Entfernung, Shouts und die Sichtbarkeit deiner Location.':'Use your credits for extra distance, shouts and visibility for your venue.'));
        const wallet=make('div','lup-credits-wallet');
        const icon=make('i','fas fa-coins');icon.setAttribute('aria-hidden','true');wallet.append(icon);
        const link=[...document.querySelectorAll('#navbarSupportedContent a')].find(a=>/paymentcredits[.;]ordercredits/i.test(a.pathname));
        const balance=Number.isFinite(pricing.balance)?number.format(pricing.balance):link?.textContent.match(/\(([^)]+)\)/)?.[1];
        wallet.append(make('span','',de?'Dein Guthaben':'Your balance'),make('strong','',balance===undefined?'Credits':balance),make('small','',balance===undefined?'LinkUUp':de?'Credits auf deinem Konto':'Credits in your account'));
        hero.append(intro,wallet);
        const order=make('section','lup-credits-order');
        const selection=make('div','lup-credits-selection');
        selection.append(make('h2','',de?'Deine nächste Aufladung':'Your next top-up'),make('p','',de?'Wähle eine Menge oder trage deinen eigenen Betrag an Credits ein.':'Choose an amount or enter your own number of credits.'));
        const packs=make('div','lup-credits-packs');packs.setAttribute('aria-label',de?'Credits-Menge auswählen':'Choose a credit amount');
        const titles=de?['Zum Start','Mehr Spielraum','Große Pläne']:['Get started','More possibilities','Bigger plans'];
        const buttons=[1,2,4].map((factor,index)=>{
            const amount=pricing.minCredits*factor;
            const button=make('button','lup-credit-pack');button.type='button';button.dataset.amount=String(amount);
            button.append(make('span','lup-pack-title',titles[index]),make('strong','',number.format(amount)),make('span','lup-pack-unit','Credits'),make('span','lup-pack-price',money.format(Math.round(amount*pricing.unitPrice*100)/100)),make('small','',de?'Basispreis':'Base price'));
            button.addEventListener('click',()=>{field.value=String(amount);field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));});
            packs.append(button);return button;
        });
        selection.append(packs,make('p','lup-credit-pack-note',de?'Basispreise, zuzüglich möglicher Steuern und Zahlungsgebühren.':'Base prices, plus applicable taxes and payment fees.'));
        const heading=form.querySelector('.card-title');if(heading)heading.textContent=de?'Deine Auswahl':'Your selection';
        const label=form.querySelector('label[for="'+field.id+'"]');
        if(label){[...label.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());label.prepend(document.createTextNode(de?'Anzahl Credits':'Number of credits'));}
        field.inputMode='numeric';
        const quote=make('div','lup-credit-quote');
        quote.append(make('span','',de?'Basispreis deiner Auswahl':'Base price of your selection'));
        const price=make('output');price.setAttribute('aria-live','polite');quote.append(price);
        const note=make('p','lup-credit-price-note',de?'Basispreis ohne Steuern und mögliche Zahlungsgebühren. Der Gesamtbetrag richtet sich nach Rechnungsadresse und Zahlungsart; prüfe ihn im Bestellablauf.':'Base price excludes taxes and possible payment fees. The total depends on billing address and payment method; review it during checkout.');
        const actions=form.querySelector('.gdt-form-actions');actions.before(quote,note);
        const submit=form.querySelector('input[type=submit]');if(submit)submit.value=de?'Weiter zur Übersicht':'Review selection';
        const update=()=>{
            const raw=field.value.trim(),amount=/^\d+$/.test(raw)?Number(raw):NaN;
            const valid=Number.isSafeInteger(amount)&&amount>0;
            price.textContent=valid?money.format(Math.round(amount*pricing.unitPrice*100)/100):(de?'Menge eingeben':'Enter an amount');
            buttons.forEach(button=>button.setAttribute('aria-pressed',String(valid&&Number(button.dataset.amount)===amount)));
        };
        field.addEventListener('input',update);field.addEventListener('change',update);update();
        order.append(selection,form);
        const uses=make('section','lup-credits-uses');uses.append(make('h2','',de?'Deine Credits. Dein nächster Schritt.':'Your credits. Your next step.'));
        const grid=make('div','lup-credit-uses-grid');
        const features=de?[
            ['street-view','Mehr Entfernung','Über „Entfernung kaufen“ erweiterst du deine persönliche Chat-Reichweite. Den Umfang wählst du dort aus.',''],
            ['bullhorn','Ein Shout. Mehr Menschen.','Erreiche besetzte Locations mit einer Nachricht. Der Credit-Verbrauch richtet sich nach dem gewählten Radius.',''],
            ['map-marker-alt','Deine Location sichtbarer','Als berechtigter Betreiber kannst du den Sichtbarkeitsradius deiner Location erweitern. Credits ersetzen keine Betreiberfreigabe.','']
        ]:[
            ['street-view','More distance','Use “Buy distance” to extend your personal chat range. Choose the range in that feature.',''],
            ['bullhorn','One shout. More people.','Send a message to occupied locations. Credits used depend on the selected radius.',''],
            ['map-marker-alt','Let your venue be seen','Authorized operators can extend their venue’s visibility radius. Credits do not grant operator access.','']
        ];
        features.forEach(([symbol,title,text,status])=>{
            const card=make('article','lup-credit-use'+(status?' lup-credit-planned':''));
            const mark=make('i','fas fa-'+symbol);mark.setAttribute('aria-hidden','true');card.append(mark);
            if(status)card.append(make('span','lup-credit-status',status));
            card.append(make('h3','',title),make('p','',text));grid.append(card);
        });
        uses.append(grid);
        const help=make('section','lup-credits-help');
        help.append(make('h2','',de?'Gut zu wissen':'Good to know'));
        [[de?'Sind Credits Euro?':'Are credits euros?',de?'Nein. Credits sind App-Guthaben. Der Kaufpreis wird dir in der Auswahl angezeigt; eine Gleichsetzung von einem Credit mit einem Euro gilt hier nicht.':'No. Credits are app balance. The purchase price is shown in your selection; one credit is not equivalent to one euro.'],
         [de?'Kann ich damit Essen und Getränke bezahlen?':'Can I pay for food and drinks?',de?'Diese Credits sind derzeit nicht für Barzahlungen freigegeben. Der Gastro-Pilot ist davon getrennt.':'These credits are not currently enabled for bar payments. The gastro pilot is separate.'],
         [de?'Was passiert nach der Auswahl?':'What happens after selection?',de?'Du gehst zur Bestellübersicht. Prüfe dort Menge, Gesamtpreis und die angebotene Zahlungsart, bevor du eine Bestellung bestätigst.':'Continue to the order overview. Check the amount, total price and available payment method before confirming an order.']].forEach(([q,a])=>{const item=make('details');item.append(make('summary','',q),make('p','',a));help.append(item);});
        content.classList.add('lup-credits-page');document.body.classList.add('lup-credits-focused');
        const back=content.querySelector('.lup-app-return');if(back)back.textContent=de?'← Zurück zu LinkUUp':'← Back to LinkUUp';
        if(back)back.after(hero,uses,order,help);else content.prepend(hero,uses,order,help);
    };
    // A non-interactive street scene. The header reserves its space in CSS.
    const addNeighbourhood = content => {
        const head = content.querySelector('.lup-admin-hub-head,.lup-room-composer-head,.operator-invitation');
        if (!head) return;
        const scene = document.createElement('div');
        scene.className = 'lup-neighbourhood';
        scene.setAttribute('aria-hidden', 'true');
        scene.innerHTML = `<svg viewBox="0 0 360 200" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">
            <g stroke="var(--shell-accent)" opacity=".22">
                <path d="M25 92 141 26l189 88-119 68Z" stroke-dasharray="2 6"/>
                <ellipse cx="187" cy="111" rx="162" ry="62" transform="rotate(-9 187 111)"/>
                <path d="M87 31v10m-5-5h10M297 63v8m-4-4h8"/>
            </g>
            <g stroke="var(--scene-edge)">
                <path fill="var(--scene-shadow)" d="m22 112 131-61 183 49v10l-151 79-75-29-35 3-53-40Z"/>
                <path fill="var(--scene-map)" d="m22 112 131-68 183 56-151 78-74-29-35 3Z"/>
                <path fill="var(--scene-light)" d="m22 112 54 40 35-3 74 29 1-16-75-25-37 3Z"/>
                <path d="m43 101 144 54 112-57M91 77l144 56M67 124l123-66m-79 79 125-68m-53 93 113-62M128 57l149 55" opacity=".8"/>
            </g>
            <path d="m60 126 78-41 109 40-53 28" stroke="var(--scene-trail)" stroke-width="2.6"/>
            <g stroke="var(--scene-trail)">
                <circle cx="60" cy="126" r="6"/><circle cx="194" cy="153" r="6"/>
                <circle cx="60" cy="126" r="2" fill="var(--scene-trail)"/><circle cx="194" cy="153" r="2" fill="var(--scene-trail)"/>
            </g>
            <path fill="var(--scene-light)" d="M80 107V74l24-12 21 9v32l-25 12Z"/>
            <path fill="var(--scene-shadow)" d="m100 82 25-11v32l-25 12Z"/>
            <path fill="var(--scene-roof)" d="m80 74 24-12 21 9-25 11Z"/>
            <path d="m86 83 8 3m-8 5 8 3m-8 5 8 3" stroke="var(--scene-window)" stroke-width="3"/>
            <path fill="var(--scene-light)" d="M228 101V56l30-16 21 10v45l-31 16Z"/>
            <path fill="var(--scene-shadow)" d="m248 66 31-16v45l-31 16Z"/>
            <path fill="var(--scene-roof)" d="m228 56 30-16 21 10-31 16Z"/>
            <path d="m255 72 16-8m-16 18 16-8m-16 18 16-8" stroke="var(--scene-window)" stroke-width="3"/>
            <path fill="var(--scene-roof)" d="M126 112V79l45-20 54 20v33l-43 23Z"/>
            <path fill="var(--scene-light)" d="m182 99 43-20v33l-43 23Z"/>
            <path fill="var(--scene-shadow)" d="m137 111 1-18 17 7v18Zm25 10v-19l12 5v19Zm30 1v-16l24-12v16Z"/>
            <path d="m123 79 48-23 57 22-46 23Z" fill="var(--scene-window)" stroke="var(--scene-edge)"/>
            <path d="m123 79 59 22-6 10-60-23Z" fill="var(--scene-trail)"/>
            <path d="m130 82-6 9m21-4-6 9m21-3-6 9m21-4-6 9" stroke="var(--scene-shadow)" stroke-width="6" stroke-linecap="butt"/>
            <path d="m182 101 46-23 4 9-56 24Z" fill="var(--scene-shadow)"/>
            <g fill="var(--scene-trail)"><circle cx="106" cy="113" r="8"/><circle cx="246" cy="92" r="8"/><circle cx="293" cy="95" r="6"/></g>
            <path d="M106 113v12m140-33v14m47-10v9" stroke="var(--scene-shadow)" stroke-width="3"/>
            <ellipse cx="174" cy="77" rx="18" ry="6" fill="var(--scene-shadow)" opacity=".6"/>
            <circle cx="174" cy="37" r="35" fill="var(--scene-trail)" opacity=".13"/>
            <path d="M174 75c-8-10-25-22-25-38a25 25 0 1 1 50 0c0 16-17 28-25 38Z" fill="var(--scene-trail)" stroke="var(--scene-shadow)" stroke-width="2"/>
            <circle cx="174" cy="37" r="10" fill="var(--scene-shadow)"/>
            <circle cx="174" cy="37" r="4" fill="var(--scene-window)"/>
        </svg>`;
        head.append(scene);
    };

    const enhanceOperatorPreview = content => {
        const dialog=content.querySelector('.operator-preview-dialog');
        if (!dialog || typeof dialog.showModal !== 'function') return;
        let opener;
        content.querySelectorAll('[data-operator-preview]').forEach(link=>link.addEventListener('click',event=>{
            event.preventDefault();opener=link;
            dialog.querySelector('h2').textContent=link.querySelector('strong').textContent;
            const img=dialog.querySelector('img');
            img.alt=link.querySelector('strong').textContent+' – Beispieldaten';
            img.src=window.matchMedia('(max-width:680px)').matches ? link.href.replace('-preview.png','-mobile-preview.png') : link.href;
            dialog.showModal();document.body.classList.add('operator-preview-open');
            dialog.querySelector('[data-preview-close]').focus();
        }));
        dialog.querySelector('[data-preview-close]').addEventListener('click',()=>dialog.close());
        dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
        dialog.addEventListener('close',()=>{document.body.classList.remove('operator-preview-open');opener?.focus({preventScroll:true});});
    };
    const enhanceOrders = (content, de) => {
        const addresses=/\/address[.;]ownaddresses[.;]/i.test(location.pathname);
        if (!addresses && !/\/payment[.;](?:yourorders|orders)[.;]/i.test(location.pathname)) return;
        const personal=/[.;]yourorders[.;]/i.test(location.pathname);
        const table=content.querySelector('.gdt-table table'), form=table?.closest('form');
        if (!table || !form) return;
        const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
        content.classList.add('lup-orders-page');
        const hero=make('header','lup-orders-hero');
        hero.append(make('span','lup-orders-kicker','DEIN LINKUUP'),make('h1','',personal?(de?'Deine Bestellungen':'Your orders'):(de?'Bestellungen':'Orders')),make('p','',personal?(de?'Alles an einem Ort: deine Käufe, Zahlungen und der Stand deiner Bestellungen.':'Your purchases, payments and order progress, together in one place.'):(de?'Bestellungen, Zahlungen und Bearbeitungsstand im Überblick.':'Orders, payments and processing status at a glance.')));
        if(addresses){
            hero.querySelector('h1').textContent=de?'Deine Adressen':'Your addresses';
            hero.querySelector('p').textContent=de?'Verwalte deine Adressen und wähle deine Standardadresse.':'Manage your addresses and choose your default address.';
        }
        content.prepend(hero);
        const nav=content.querySelector('.lup-section-nav');
        if(nav){nav.classList.add('lup-orders-links');hero.after(nav);}
        const caption=form.querySelector('.gdo-table-caption');
        if(caption)caption.classList.add('lup-orders-count');
        const details=make('details','lup-order-filters');
        details.append(make('summary','',addresses?(de?'Adressen filtern':'Filter addresses'):(de?'Bestellungen filtern':'Filter orders')));
        const grid=make('div','lup-order-filter-grid');details.append(grid);
        const heads=[...table.querySelectorAll('thead th')];
        heads.forEach((th,index)=>{
            const inputs=[...th.querySelectorAll('input,select')];
            const title=th.querySelector('.gdt-table-order')?.textContent.trim() || (index===1?(de?'Beleg':'Receipt'):(de?'Details':'Details'));
            th.setAttribute('scope','col');
            if(!th.textContent.trim())th.append(document.createTextNode(title));
            table.querySelectorAll('tbody tr').forEach(row=>{if(row.cells[index])row.cells[index].dataset.label=title;});
            if(!inputs.length)return;
            const group=make('fieldset','lup-order-filter');group.append(make('legend','',title));
            inputs.forEach((input,n)=>{
                const label=make('label','',inputs.length>1?(n===0?(de?'Von':'From'):(de?'Bis':'To')):(de?'Suchtext':'Search text'));
                label.append(input);group.append(label);
            });grid.append(group);
        });
        const active=[...grid.querySelectorAll('input,select')].some(e=>e.value.trim());
        details.open=active;
        const actions=make('div','lup-order-filter-actions');
        const apply=make('button','',de?'Filter anwenden':'Apply filters');apply.type='submit';
        const clear=make('a','',de?'Filter zurücksetzen':'Clear filters');clear.href=location.pathname+'?_lang='+(de?'de':'en');
        actions.append(apply,clear);details.append(actions);form.prepend(details);
        const scroll=table.closest('.lup-table-scroll');
        if(!table.querySelector('tbody tr')){
            scroll.hidden=true;
            const empty=make('section','lup-orders-empty');
            const icon=make('i','fas fa-receipt');icon.setAttribute('aria-hidden','true');empty.append(icon);
            empty.append(make('h2','',active?(de?'Keine passenden Bestellungen':'No matching orders'):(personal?(de?'Dein nächster Moment wartet.':'Your next moment awaits.'):(de?'Noch keine Bestellungen':'No orders yet'))),
                make('p','',active?(de?'Passe deine Filter an oder zeige wieder alle Bestellungen.':'Adjust your filters or show all orders again.'):(personal?(de?'Hier erscheinen deine Bestellungen, sobald du etwas bestellst. Entdecke, was du mit LinkUUp Credits machen kannst.':'Your orders will appear here when you place one. Discover what you can do with LinkUUp Credits.'):(de?'Sobald Bestellungen vorliegen, findest du hier ihren Zahlungs- und Bearbeitungsstand.':'Orders will appear here with their payment and processing status.'))));
            const cta=make('a','lup-orders-cta',active?(de?'Alle Bestellungen anzeigen':'Show all orders'):(de?'Credits entdecken':'Explore credits'));
            cta.href=active?clear.href:'/paymentcredits.ordercredits.html?_lang='+(de?'de':'en');if(addresses){
                icon.className='fas fa-map-marker-alt';
                empty.querySelector('h2').textContent=active?(de?'Keine passenden Adressen':'No matching addresses'):(de?'Noch keine Adresse hinterlegt':'No address saved yet');
                empty.querySelector('p').textContent=active?(de?'Passe die Filter an, um deine Adressen zu finden.':'Adjust the filters to find your addresses.'):(de?'Füge eine Adresse hinzu, wenn du sie für eine Bestellung benötigst.':'Add an address when you need it for an order.');
                cta.textContent=active?(de?'Alle Adressen anzeigen':'Show all addresses'):(de?'Adresse hinzufügen':'Add address');
                cta.href=active?clear.href:'/address.add.html?_rb='+encodeURIComponent(location.pathname)+'&_lang='+(de?'de':'en');
            }
            if(personal || active || addresses)empty.append(cta);scroll.after(empty);
        }
    };
    const enhanceProfile = (content, de) => {
        if (!/\/user[.;]profile[.;]/i.test(location.pathname)) return;
        const fields=content.querySelector('.gdt-card-fields'), card=fields?.closest('.card');
        if(!fields || !card)return;
        content.classList.add('lup-person-page');card.classList.add('lup-person-card');
        const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;};
        const names=de?['Über mich','Aktivität','Kontakt & Einstellungen','Technische Angaben']:['About me','Activity','Contact & settings','Technical details'];
        const groups=names.map((name,i)=>{const section=make(i===3?'details':'section','lup-person-section');section.append(make(i===3?'summary':'h2','',name));const list=make('div','lup-person-facts');section.append(list);return {section,list};});
        const nodes=[...fields.children];
        for(let i=0;i<nodes.length;i++){
            const label=nodes[i],value=nodes[i+1];
            if(!(label.matches('label,.gdt-card-label') && value?.matches('span,.gdt-card-message')))continue;
            i++;
            const text=[...label.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim().replace(/[:\s]+$/,'');
            let group=0;
            if(/IP$|Bildschirm|Geräteversion|Geschwindigkeit|screen|user.agent|speed/i.test(text))group=3;
            else if(/Aktivität|Profiltreffer|Likes|High Fives|Registriert|beschäftigt|activity|views|registered|status/i.test(text))group=1;
            else if(/Mail|Telegram|WhatsApp|URL|Adresse|Addresse|Zeitzone|Aktivierungs|mitteilen|outside_visible|timezone|address|activation/i.test(text))group=2;
            const fallback=label.querySelector('.gdo-utf8-icon-text,.gdo-utf8-icon-select,.gdo-utf8-icon-dog,.gdo-utf8-icon-account_balance,.gdo-utf8-icon-telegram');
            if(fallback){const symbol=document.createElement('i');symbol.className='fas fa-'+(/Religion/i.test(text)?'landmark':/pet|Haustier/i.test(text)?'paw':/City|State/i.test(text)?'map-marker-alt':'circle');symbol.setAttribute('aria-hidden','true');fallback.replaceChildren(symbol);}
            const aliases={'__lup_profile_outside_visible':de?'Profil außerhalb einer Location':'Profile outside a location','Living State':de?'Bundesland / Region':'State / region','Living City':de?'Wohnort':'City'};
            if(aliases[text]){[...label.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove());label.append(document.createTextNode(aliases[text]));}
            const item=make('div','lup-person-fact');
            if(value.matches('.gdt-card-message'))item.classList.add('lup-person-story');
            const raw=value.textContent.trim();if(!raw || /^(Nicht angegeben|Not specified|---.*---)$/i.test(raw))item.classList.add('lup-person-empty');
            item.append(label,value);groups[group].list.append(item);
        }
        groups.forEach(({section,list})=>{if(list.children.length)fields.append(section);});
        const edit=content.querySelector('.gdt-panel a[href*="account.allsettings"]');
        if(edit){const panel=edit.closest('.card');edit.textContent=de?'Profil bearbeiten':'Edit profile';edit.classList.add('lup-person-edit');card.querySelector('.card-header')?.append(edit);if(panel && panel!==card)panel.remove();}
    };
    const enhanceStatistics = content => {
        const root=content.querySelector('.lup-room-statistics');if(!root)return;
        const locationSelect=content.querySelector('.lup-statistics-room-select select');
        locationSelect?.addEventListener('change',()=>{const url=new URL(location.href);url.searchParams.set('room',locationSelect.value);location.assign(url);});
        const range=root.querySelector('select[name=date]'),start=root.querySelector('input[name=start]'),end=root.querySelector('input[name=end]');
        if(!range || !start || !end)return;
        range.setAttribute('aria-label','Zeitraum auswählen');
        const images=[...root.querySelectorAll('.gdo-jpgraph img')];
        images.forEach((img,i)=>{img.alt=i?'Nachrichten im ausgewählten Zeitraum':'Besuche im ausgewählten Zeitraum';});
        const update=()=>{
            const custom=range.value==='custom';
            [start,end].forEach(input=>{input.hidden=!custom;input.disabled=!custom;});
            end.min=start.value;start.max=end.value;
            if(!range.value || range.value==='0' || (custom&&(!start.value||!end.value||start.value>end.value)))return;
            images.forEach(img=>{const url=new URL(img.src);url.searchParams.set('date',range.value);url.searchParams.set('start',custom?start.value:'');url.searchParams.set('end',custom?end.value:'');img.src=url.href;});
        };
        [range,start,end].forEach(input=>input.addEventListener('change',update));update();
    };
    // A small, purely decorative skyline. The sky follows the same mode as the switch.
    const decorateLogin = (card, title, de) => {
        card.classList.add('lup-signin');
        const heading = card.querySelector('.card-title');
        if (heading) heading.textContent = title;
        const city = document.createElement('div');
        city.className = 'lup-signin-sky';
        city.setAttribute('aria-hidden', 'true');
        city.innerHTML = `<svg viewBox="0 0 480 92" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
            <g class="lup-night">
                <path fill="#f3faff" d="M383 13a14 14 0 1 0 12 21 15 15 0 0 1-12-21Z"/>
                <path fill="#c4e7fc" d="m88 18 1.4 4.4L94 24l-4.6 1.5L88 30l-1.6-4.5L82 24l4.4-1.6Zm240 7 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
                <path stroke="#e1f4ff" stroke-width="2.4" stroke-linecap="round" d="M48 38h.1M124 12h.1M204 25h.1M257 12h.1M303 23h.1M352 14h.1M420 25h.1M153 35h.1"/>
            </g>
            <g class="lup-day">
                <circle cx="376" cy="30" r="15" fill="#ffda88"/>
                <path fill="white" opacity=".8" d="M74 29q4-6 10-5c3-10 18-11 22 0q9-2 14 5Zm266 11q5-7 11-5c3-8 15-8 18 0q8-2 12 5Z"/>
            </g>
            <path fill="var(--ridge)" d="M0 49q40-15 80 7t96-1 101-2 80 6 65-10 58-3v46H0Z"/>
            <g fill="var(--city)">
                <path d="M0 33h26v12h12v18h12V52h17v16h20V45l11-6 11 6v24h6V56h13v9h15v14h193V62h13V48h16v16h11V52h12V35h16v23h11V42h12V23l9-4 9 4v26h11V31h24v61H0Z"/>
                <path d="M61 60l3-23 3 23Zm-4-25h14l-2 4H59Zm6-15h2v15h-2Z"/>
            </g>
            <path stroke="var(--windows)" stroke-width="3" stroke-dasharray="2 5" d="M23 39v19m-8-19v19m80-12v13m7-13v13m292-19v16m37-28v20m7-20v20m22-9v15"/>
            <path fill="none" stroke="var(--bridge)" stroke-width="2" d="M113 72h248M127 72q29-4 51-33 75 58 142 0 16 22 40 33M178 37v46m142-46v46"/>
            <path stroke="var(--bridge)" d="M165 53v19m25-23v23m14-15v15m15-9v9m15-5v5m15-5v5m15-5v5m15-9v9m15-15v15m14-23v23m24-18v18"/>
            <path fill="var(--shore)" d="M0 54q68 2 113 12t101 26H0Zm480 1q-60-6-116 13t-87 24h203Z"/>
            <path d="M203 79h42m8 0h19m-45 6h52" stroke="var(--windows)" opacity=".55" stroke-linecap="round"/>
            <g transform="translate(248 21)">
                <circle cy="10" r="19" fill="var(--pin)" opacity=".14"/>
                <path d="M0 27C-4 22-11 17-11 10a11 11 0 0 1 22 0C11 17 4 22 0 27Z" fill="var(--pin)"/>
                <circle cy="10" r="4.3" fill="var(--city)"/>
            </g>
        </svg>`;
        card.prepend(city);

        const icon = path => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
        const fields = {
            login:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M5 20a7 6 0 0 1 14 0',
            password:'M7 10V8a5 5 0 0 1 10 0v2 M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2Z M12 14v3',
            bind_ip:'M12 3 4 6v5q0 6 8 10 8-4 8-10V6Z M9 12l2 2 4-4'
        };
        for (const [name, path] of Object.entries(fields)) {
            const field = card.querySelector(`[name="${name}"]`)?.closest('.gdt-container');
            const holder = field?.querySelector('.inner-form-input > .gdo-icon');
            if (holder) holder.innerHTML = icon(path);
            if (name === 'bind_ip' && holder) field.querySelector('.form-label')?.prepend(holder);
        }
        const submit = card.querySelector('.gdt-submit');
        if (submit) submit.insertAdjacentHTML('beforeend', icon('M4 12h15m-6-6 6 6-6 6'));
        const recovery = card.querySelector('a[href*="recovery.form"]');
        if (de && recovery?.textContent.trim() === 'Passwort Vergessen?') recovery.textContent = 'Passwort vergessen?';
        const back = card.querySelector('a[href*="linkuup.welcome"] .gdo-icon');
        if (back) back.innerHTML = icon('M20 12H4m6-6-6 6 6 6');
    };

    const setupDayNight = (topbar, language) => {
        const account = topbar?.querySelector('.navbar-toggler');
        if (!account) return;
        const toggle = document.createElement('button');
        toggle.className = 'lup-sky-switch';
        if (!window.LinkUUpSky) return;
        window.LinkUUpSky.mount(toggle, language);
        account.before(toggle);
    };

    const ready = () => {
        document.body.classList.add('lup-backend');
        // The selected request language wins over a persisted account default.
        const requestedLanguage = new URL(location.href).searchParams.get('_lang');
        const language = requestedLanguage || document.documentElement.lang || window.GDO_LANGUAGE || 'de';
        const de = language.startsWith('de');
        const captions = {
            de:['Entdecken','Verwalten','Sprache','Willkommen zurück','E-Mail oder Nutzername'],
            en:['Discover','Manage','Language','Welcome back','Email or username'],
            es:['Descubrir','Gestionar','Idioma','Te damos la bienvenida','Correo o nombre de usuario'],
            fr:['Découvrir','Gérer','Langue','Bon retour','E-mail ou identifiant'],
            it:['Esplora','Gestisci','Lingua','Bentornato','E-mail o nome utente'],
            ko:['둘러보기','관리','언어','다시 오신 것을 환영합니다','이메일 또는 사용자 이름']
        };
        const [discover, manageTitle, languageTitle, welcomeTitle, loginLabel] = captions[language.slice(0, 2).toLowerCase()] || captions.en;
        const labels = de ? {open:'Menü öffnen',close:'Menü schließen',nav:'Navigation',tag:'Zusammen unterwegs',account:'Konto öffnen',areas:'Konto & Bereiche',section:'Bereich auswählen'} : {open:'Open menu',close:'Close menu',nav:'Navigation',tag:'Together nearby',account:'Open account menu',areas:'Account & areas',section:'Choose a section'};
        const trigger = document.getElementById('sidebarToggle');
        const drawer = document.getElementById('sidebar-wrapper');
        if (!trigger || !drawer) return;
        if (drawer.dataset.lupShellReady) return;
        drawer.dataset.lupShellReady = '1';
        // Keep the brand and controls fixed; module links get their own row.
        // Move the existing anchors so permissions, destinations and handlers survive.
        const topbar = trigger.closest('nav.navbar');
        const brandSlot = topbar?.querySelector('.navbar-brand');
        const topLinks = document.getElementById('top');
        const home = topLinks?.querySelector('a[href*="linkuup.welcome"],a[href*="linkuup;welcome"]');
        topbar?.classList.add('lup-shell-header');
        topbar?.classList.remove('bg-light', 'navbar-expand-lg', 'border-bottom');
        drawer.classList.remove('bg-body-tertiary', 'border-end');
        if (home && brandSlot) {
            home.classList.add('lup-shell-brand');
            home.setAttribute('aria-label', 'LinkUUp');
            home.innerHTML = 'link<span>uup</span>';
            brandSlot.append(home);
        }
        if (topLinks && brandSlot) {
            topLinks.querySelectorAll('.gdt-link').forEach(item => {
                if (!item.querySelector('a,button') && !item.textContent.trim()) item.remove();
            });
            if (topLinks.querySelector('a[href]')) {
                topLinks.classList.add('lup-context-nav');
                topLinks.setAttribute('aria-label', labels.section);
                topLinks.setAttribute('role', 'navigation');
                topbar.append(topLinks);
            } else topLinks.hidden = true;
        }
        drawer.setAttribute('aria-label', labels.nav);
        trigger.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h11M4 17h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
        const header = document.createElement('div');
        header.className = 'lup-drawer-head';
        const brand = document.createElement('div');
        brand.innerHTML = '<b>link<span>uup</span></b><small></small>';
        brand.querySelector('small').textContent = labels.tag;
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'lup-menu-close';
        closeButton.textContent = '×';
        closeButton.setAttribute('aria-label', labels.close);
        header.append(brand, closeButton);
        drawer.prepend(header);
        // Match the app drawer: fixed wordmark, profile card, one scrolling body.
        const scrollBody=document.createElement('div');scrollBody.className='lup-drawer-scroll';
        [...drawer.children].filter(node=>node!==header).forEach(node=>scrollBody.append(node));drawer.append(scrollBody);
        const ownLink=document.querySelector('#navbarSupportedContent a[href*="user.profile"]');
        if(ownLink){
            const profile=document.createElement('a');profile.className='lup-drawer-user';profile.href=ownLink.href;
            const avatar=ownLink.querySelector('img');
            if(avatar){const picture=avatar.cloneNode(true);picture.removeAttribute('style');picture.alt='';profile.append(picture);}
            else {const symbol=document.createElement('i');symbol.className='fas fa-user-circle';symbol.setAttribute('aria-hidden','true');profile.append(symbol);}
            const text=document.createElement('div'),name=document.createElement('strong'),hint=document.createElement('span');
            name.textContent=ownLink.textContent.trim().replace(/^\[|\]$/g,'');hint.textContent=de?'Dein Profil ansehen':'View your profile';text.append(name,hint);profile.append(text);scrollBody.prepend(profile);
        }
        const nav = drawer.querySelector('#leftnav');
        setupDayNight(topbar, language);
        const welcome = nav?.querySelector('a[href*="linkuup.welcome"],a[href*="linkuup;welcome"]')?.closest('li');
        if (welcome) nav.prepend(welcome);
        const lang = drawer.querySelector('.gdo-lang-switch');
        if (lang) {
            const languages = document.createElement('div');
            languages.className = 'lup-drawer-languages';
            languages.setAttribute('aria-label', de ? 'Sprache wählen' : 'Choose language');
            const item = lang.closest('li');
            const caption = document.createElement('div');
            caption.className = 'lup-drawer-section';
            caption.textContent = languageTitle;
            languages.append(caption, lang);
            const locale = language.slice(0, 2).toLowerCase();
            lang.querySelectorAll('a[href]').forEach(link => {
                if (link.pathname.includes('.lang.' + locale + '.')) link.setAttribute('aria-current', 'true');
            });
            scrollBody.append(languages);
            if (item && !item.textContent.trim()) item.hidden = true;
        }
        if(nav){
            const section=document.createElement('div');section.className='lup-drawer-section';section.textContent=discover;nav.before(section);
            const manage=document.createElement('ul');manage.className='lup-drawer-manage';
            document.querySelectorAll('#navbarSupportedContent a[href]').forEach(source=>{
                if(source===ownLink || /admin[.;]|linkuup[.;]main/i.test(source.pathname))return;
                const item=document.createElement('li'),link=source.cloneNode(true);link.removeAttribute('id');
                const module=source.pathname.split('/').pop().split(/[.;]/)[0].toLowerCase();
                const tones={friends:'#edb8cf',paymentcredits:'#e5c88f',account:'#adcaf1',login:'#d5a9b9'};
                item.style.setProperty('--nav-tone',tones[module]||'#bce8fa');
                const icon=link.querySelector('i');const icons={friends:'users',account:'cog',paymentcredits:'coins',payment:'receipt',gallery:'images',logs:'history',login:'sign-out-alt'};
                if(icon && icons[module])icon.className='fas fa-'+icons[module];
                item.append(link);manage.append(item);
            });
            if(manage.children.length){const title=document.createElement('div');title.className='lup-drawer-section';title.textContent=manageTitle;nav.after(title,manage);}
        }
        // Keep the server-rendered time zone form and all of its handlers together.
        const timeZone = nav?.querySelector('#form_tzform')?.closest('li');
        if (timeZone) {
            const list = document.createElement('ul');
            list.className = 'lup-drawer-local';
            list.append(timeZone);
            (scrollBody.querySelector('.lup-drawer-manage') || nav).after(list);
        }
        // Use the app's static line icons; retain the original anchors and permissions.
        const drawerIcons = {"discover": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M16 8l-3 5-5 3 3-5Z\"/></svg>", "friends": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4\"/></svg>", "settings": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2\"/></svg>", "account": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 21v-2a8 8 0 0 1 16 0v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8\"/></svg>", "credits": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 6h17v14H3Z M3 6V4h14 M15 11h6v5h-6Z\"/></svg>", "gastro": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 3h7v18H4Z M14 3h6v18h-6 M6 7h3 M6 11h3 M16 7h2 M16 11h2\"/></svg>", "private-messages": "<svg class=\"lup-nav-line-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M4 4h16v12H9l-5 4Z\"/></svg>"};
        const extraPaths = {
            app:'M20 12H4m7-7-7 7 7 7',
            login:'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4 M3 12h12m-5-5 5 5-5 5',
            register:'M14 20v-1a6 6 0 0 0-12 0v1 M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 11h6m-3-3v6',
            avatar:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 18q6-7 12 0',
            gallery:'M3 3h18v18H3Z M3 16l5-5 4 4 3-3 6 6 M8 7h.01', news:'M4 3h16v18H4Z M8 7h8 M8 11h8 M8 15h5', logout:'M9 4H4v16h5 M10 12h11 M17 8l4 4-4 4'};
        Object.entries(extraPaths).forEach(([key,path])=>{drawerIcons[key]='<svg class="lup-nav-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="'+path+'"/></svg>';});
        drawer.querySelectorAll('#leftnav a,.lup-drawer-manage a').forEach(link => {
            const route = new URL(link.href).pathname.toLowerCase();
            const key = link.classList.contains('lup-drawer-return') ? 'app' : /logout/.test(route) ? 'logout' : /login/.test(route) ? 'login' :
                /register/.test(route) ? 'register' : /avatar/.test(route) ? 'avatar' : /gallery/.test(route) ? 'gallery' : /news/.test(route) ? 'news' : /paymentcredits/.test(route) ? 'credits' : /friends/.test(route) ? 'friends' : /account/.test(route) ? 'settings' : /operator|gastro|roomadmin/.test(route) ? 'gastro' : /profile/.test(route) ? 'account' : /message|chat/.test(route) ? 'private-messages' : 'discover';
            const holder = document.createElement('span');
            holder.className = 'gdo-icon';
            holder.innerHTML = drawerIcons[key];
            const oldIcon = link.querySelector('.gdo-icon,i');
            if (oldIcon) oldIcon.replaceWith(holder); else link.prepend(holder);
        });
        drawer.querySelectorAll('li').forEach(item => {
            if (!item.querySelector('a,button,input,select') && !item.textContent.trim()) item.hidden = true;
        });
        drawer.querySelectorAll('a[href]').forEach(link => {
            const target = new URL(link.href);
            const current = !link.classList.contains('lup-drawer-return') && target.origin === location.origin &&
                (target.pathname === location.pathname || (document.querySelector('.lup-arrival') && target.pathname.includes('linkuup.welcome')));
            if (current && !link.closest('.gdo-lang-switch')) link.setAttribute('aria-current', 'page');
        });
        const shade = document.createElement('button');
        shade.type = 'button';
        shade.className = 'lup-menu-shade';
        shade.setAttribute('aria-label', labels.close);
        shade.hidden = true;
        document.body.append(shade);
        trigger.setAttribute('aria-controls', drawer.id);
        const page = document.getElementById('page-content-wrapper');
        const footer = document.querySelector('body > footer');
        const setOpen = (open, restore = false) => {
            if (open) {
                closeAccount();
                drawer.dataset.lupAnimated = '1';
            }
            document.body.classList.toggle('lup-arrival-menu-open', open);
            trigger.setAttribute('aria-expanded', String(open));
            trigger.setAttribute('aria-label', open ? labels.close : labels.open);
            drawer.inert = !open;
            drawer.setAttribute('aria-hidden', String(!open));
            if (page) page.inert = open;
            if (footer) footer.inert = open;
            shade.hidden = !open;
            // Never reset focus after the user has already started tabbing.
            if (open) {
                closeButton.focus({preventScroll:true});
                // Some reduced-motion styles finish visibility on the next frame.
                if (!drawer.contains(document.activeElement)) requestAnimationFrame(() => {
                    if (!drawer.inert && !drawer.contains(document.activeElement)) closeButton.focus({preventScroll:true});
                });
            } else if (restore) trigger.focus();
        };
        trigger.addEventListener('click', event => {
            event.preventDefault(); event.stopImmediatePropagation();
            setOpen(!document.body.classList.contains('lup-arrival-menu-open'));
        }, true);
        // Release the backdrop and inert state before following a menu destination.
        drawer.addEventListener('click', event => {
            const link=event.target.closest('a[href]');
            if (!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            if (link.matches('[data-bs-toggle], [aria-expanded]') || link.getAttribute('href')==='#') return;
            setOpen(false);
        });
        closeButton.addEventListener('click', () => setOpen(false, true));
        shade.addEventListener('click', () => setOpen(false, true));
        document.addEventListener('keydown', event => {
            if (!document.body.classList.contains('lup-arrival-menu-open')) return;
            if (event.key === 'Escape') setOpen(false, true);
            if (event.key === 'Tab') {
                const items = [...drawer.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled])')].filter(el => el.getClientRects().length);
                if (!drawer.contains(document.activeElement)) { event.preventDefault(); closeButton.focus(); }
                else if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
                else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0]?.focus(); }
            }
        });
        window.addEventListener('pageshow', () => setOpen(false));
        setOpen(false);
        const content = document.getElementById('content-wrap');
        if (content) {
            if (/\/admin[.;]/i.test(location.pathname)) content.classList.add('lup-admin-page');
            content.querySelectorAll('.gdt-bar, .lup-admin-nav').forEach(bar => {
                if (bar.closest('form,.gdt-form,.gdt-list-item')) return;
                if (bar.querySelectorAll('a[href]').length > 1) bar.classList.add('lup-section-nav');
            });
            if (/\/friends[.;]/i.test(location.pathname)) {
                content.classList.add('lup-friends-page');
                content.querySelectorAll('a[href]').forEach(link => {
                    const match = new URL(link.href).pathname.match(/friends[.;](requesting|requests|request|friendlist)\.html/i);
                    if (!match || !link.closest('.lup-section-nav')) return;
                    const names = {request:'Freund hinzufügen',friendlist:'Meine Freunde',requests:'Eingehende Anfragen',requesting:'Gesendete Anfragen'};
                    link.textContent = de ? names[match[1].toLowerCase()] : link.textContent.replace(/\s*\(%[ds]\)/g,'');
                    if (new URL(link.href).pathname === location.pathname) link.setAttribute('aria-current','page');
                });
            }
            // Rooms.php has six columns, plus an optional staff flyer. Keep the
            // actual cells, sort links and filter fields in the original table.
            const rooms = /\/linkuup[.;]rooms[.;]/i.test(location.pathname);
            const roomList = table => {
                if (!rooms || !table.tHead || table.tFoot || table.tBodies.length !== 1) return false;
                const heading = Array.from(table.tHead.rows).at(-1);
                if (!heading || ![6, 7].includes(heading.cells.length)) return false;
                const columns = Array.from(heading.cells);
                const rows = Array.from(table.tBodies[0].rows);
                const flat = row => row.cells.length === columns.length &&
                    Array.from(row.cells).every(cell => cell.colSpan === 1 && cell.rowSpan === 1);
                if (!rows.length || !flat(heading) || !rows.every(flat)) return false;
                const labels = columns.map(cell => (cell.querySelector('label') || cell).textContent.trim());
                if (labels.some(label => !label)) return false;
                columns.forEach(th => th.setAttribute('scope','col'));
                heading.classList.add('lup-room-columns');
                table.tHead.classList.toggle('lup-plain-columns', table.tHead.rows.length === 1 &&
                    !heading.querySelector('a,button,input,textarea,select,[tabindex]'));
                rows.forEach(row => Array.from(row.cells).forEach((cell,i) => {
                    if (cell.dataset.roomLabel !== labels[i]) cell.dataset.roomLabel = labels[i];
                }));
                return true;
            };
            const decorateTables = () => {
                content.querySelectorAll('table').forEach(table => {
                    if (table.closest('.editormd,.CodeMirror')) return;
                    table.classList.add('lup-data-table');
                    let wrap=table.parentElement.closest('.lup-table-scroll');
                    if (!wrap) {
                        wrap=document.createElement('div');wrap.className='lup-table-scroll';
                        wrap.tabIndex=0;wrap.setAttribute('role','region');
                        table.before(wrap);wrap.append(table);
                    } else if (table.parentElement !== wrap) return;
                    const compact=roomList(table);
                    table.classList.toggle('lup-room-list',compact);
                    wrap.classList.toggle('lup-room-wrap',compact);
                    wrap.setAttribute('aria-label',compact ? (de?'Orte':'Locations') :
                        (de?'Tabelle horizontal scrollen':'Scroll table horizontally'));
                });
            };
            decorateTables();
            if (/\/payment[.;]orders[.;]/i.test(location.pathname)) {
                const caption = content.querySelector('.gdo-table-caption');
                if (caption && caption.textContent.includes('__list_payment_orders')) {
                    const count = caption.textContent.match(/\[(\d+)\]/)?.[1];
                    caption.textContent = (de ? 'Bestellungen' : 'Orders') + (count ? ' (' + count + ')' : '');
                }
            }
            if (/\/gallery[.;](gallerylist|show|crud)[.;]/i.test(location.pathname)) {
                content.classList.add('lup-gallery-page');
                if (/\/gallery[.;]gallerylist[.;]/i.test(location.pathname)) {
                    const title = content.querySelector('.gdt-list-title');
                    if (title && de) title.textContent = title.textContent.replace(/Gallerien/g, 'Galerien').replace(/^1 Galerien$/, '1 Galerie');
                    const create = content.querySelector('a[href*="gallery.crud"]');
                    if (create) {
                        create.classList.add('lup-gallery-create');
                        if (de) create.childNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE)n.textContent=n.textContent.replace('Gallerie','Galerie');});
                    }
                }
            }
            enhanceAccountSettings(content, de);
            enhanceEditors(content);
            enhanceCredits(content, de);
            addNeighbourhood(content);
            enhanceOperatorPreview(content);
            if (/\/news[.;]/i.test(location.pathname)) {
                content.classList.add('lup-news-page');
                if (/newsletterabbo[.;]/i.test(location.pathname)) content.classList.add('lup-news-subscribe');
                if (/write(?:[.;])/i.test(location.pathname)) content.classList.add('lup-news-compose');
                content.querySelectorAll('.lup-section-nav a').forEach(link=>{
                    const path=new URL(link.href).pathname;
                    if (/rssfeed/.test(path)) {link.classList.add('lup-news-rss');link.setAttribute('title',de?'RSS-Feed im Feedreader abonnieren':'Subscribe with your feed reader');}
                    if (/newsletterabbo/.test(path)) link.classList.add('lup-news-newsletter');
                    if (/news[.;]write[.;]/.test(path)) link.classList.add('lup-news-write');
                    if(path===location.pathname)link.setAttribute('aria-current','page');
                });
            }
            enhanceOrders(content, de);
            enhanceProfile(content, de);
            enhanceStatistics(content);
            const logs=content.querySelector('.gdo-logs');
            if(logs){
                const head=document.createElement('header');head.className='lup-logs-heading';
                const title=document.createElement('h1'),description=document.createElement('p');
                title.textContent=de?'Meine Logs':'My logs';description.textContent=de?'Einträge finden, Abläufe nachvollziehen. Wähle eine Datei oder suche nach einem Begriff.':'Find entries and trace activity. Choose a file or search for a term.';
                head.append(title,description);logs.prepend(head);
            }
            // Filtered and asynchronously loaded tables need the same treatment.
            let tableFrame=0;
            new MutationObserver(records => {
                if (tableFrame || !records.some(record => (rooms && record.target.closest('table')) ||
                    [...record.addedNodes].some(node => node.nodeType===1 && (node.matches('table') || node.querySelector('table'))))) return;
                tableFrame=requestAnimationFrame(()=>{tableFrame=0;decorateTables();});
            }).observe(content,{childList:true,subtree:true});
        }
        document.querySelectorAll('.lup-context-nav a[href],.lup-section-nav a[href]').forEach(link => {
            const target = new URL(link.href);
            const current = new URL(location.href);
            const params = url => [...url.searchParams].filter(([key]) => !['_lang','lang'].includes(key)).sort().toString();
            if (target.origin === current.origin && target.pathname === current.pathname && params(target) === params(current)) link.setAttribute('aria-current', 'page');
        });
        const accountPanel=document.getElementById('navbarSupportedContent');
        const account = document.querySelector('.navbar-toggler');
        // Bootstrap ignores hide() during the opening transition. Honour a
        // dismissal on 'shown' without moving focus back into the old panel.
        let dismissOnOpen = false;
        const accountOpen = () => account?.getAttribute('aria-expanded') === 'true';
        const closeAccount = () => {
            if (accountOpen() && accountPanel?.classList.contains('collapsing')) {
                dismissOnOpen = true;
                return;
            }
            window.bootstrap?.Collapse?.getInstance(accountPanel)?.hide();
        };
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && accountOpen()) {
                closeAccount();
                if (drawer.inert) account.focus();
            }
        });
        const dismissOutside = event => {
            if (accountOpen() && !event.target.closest('#navbarSupportedContent,.navbar-toggler')) closeAccount();
        };
        document.addEventListener('click', dismissOutside);
        document.addEventListener('focusin', dismissOutside);
        accountPanel?.addEventListener('click', event => {
            const link=event.target.closest('a[href]');
            if (!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.hasAttribute('data-bs-toggle')) return;
            closeAccount();
        });
        window.addEventListener('pageshow',closeAccount);
        account?.setAttribute('aria-label', labels.account);
        if (account) account.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>';
        if (accountPanel) {
            accountPanel.setAttribute('aria-label', labels.areas);
            const title = document.createElement('div');
            title.className = 'lup-account-title';
            title.textContent = labels.areas;
            accountPanel.prepend(title);
            // Give generic framework links a recognisable icon, preserving real avatars.
            const accountIcons = {register:'fa-user-plus',login:'fa-sign-in-alt',account:'fa-cog',admin:'fa-shield-alt',friends:'fa-users',gallery:'fa-images',logs:'fa-history',payment:'fa-receipt',paymentcredits:'fa-coins',linkuup:'fa-link'};
            accountPanel.querySelectorAll('a[href]').forEach(link => {
                const icon = link.querySelector('.gdo-icon .fa-link');
                const module = new URL(link.href).pathname.split('/').pop().split(/[.;]/)[0].toLowerCase();
                if (icon && accountIcons[module]) {
                    const name = /login[.;]logout/i.test(link.pathname) ? 'fa-sign-out-alt' : accountIcons[module];
                    icon.classList.replace('fa-link', name);
                    icon.setAttribute('aria-hidden', 'true');
                }
            });
            accountPanel.addEventListener('show.bs.collapse', () => { dismissOnOpen = false; });
            accountPanel.addEventListener('shown.bs.collapse', () => {
                if (dismissOnOpen || !drawer.inert) closeAccount();
                else accountPanel.querySelector('a[href]')?.focus();
            });
        }
        // Correct labels only on the login view; no form fields or validation change.
        if (/\/login\.form\.html$/i.test(location.pathname)) {
            const card = document.querySelector('#content-wrap input[name="login"]')?.closest('.gdt-form');
            if (card) {
                decorateLogin(card, welcomeTitle, de);
                document.title = (de ? 'Anmeldung' : welcomeTitle) + ' · LinkUUp';
            }
            const identity = document.querySelector('label[for="login"]');
            if (identity?.firstChild?.nodeType === Node.TEXT_NODE) identity.firstChild.textContent = loginLabel + ' ';
        }
    };
    // The existing privacy overlay covers the form. Keep initial focus on
    // the notice itself, never on a hidden field or the consent action.
    const focusNotice = () => {
        const notice = document.querySelector('#gdo_dsgvo_panel .gdo_dsgvo_info');
        if (!notice) return;
        const message = notice.querySelector('p');
        if (message) {
            message.id ||= 'lup-notice-text';
            notice.setAttribute('aria-labelledby', message.id);
        }
        notice.setAttribute('role', 'dialog');
        notice.setAttribute('aria-modal', 'true');
        notice.tabIndex = -1;
        const guard = () => {
            if (!notice.isConnected) {
                document.removeEventListener('focusin', guard);
                return;
            }
            if (!notice.contains(document.activeElement) && notice.getClientRects().length &&
                getComputedStyle(notice).visibility === 'visible') notice.focus({preventScroll:true});
        };
        document.addEventListener('focusin', guard);
        guard();
    };
    const initialize = () => {
        try { ready(); } finally { document.documentElement.classList.remove('lup-view-pending'); }
        focusNotice();
    };
    document.getElementById('content-wrap') ? initialize() : document.addEventListener('DOMContentLoaded', initialize, {once:true});
})();
