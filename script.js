document.addEventListener('DOMContentLoaded', () => {
    const footerYear = document.getElementById('footerYear');
    if (footerYear) footerYear.textContent = new Date().getFullYear();

    const notFoundPath = document.getElementById('notFoundPath');
    if (notFoundPath) {
        const requestedFrom = new URLSearchParams(window.location.search).get('from');
        const requested = requestedFrom || (window.location.pathname + window.location.search);
        try {
            notFoundPath.textContent = decodeURIComponent(requested);
        } catch (error) {
            notFoundPath.textContent = requested;
        }
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            '.editorial-subtitulo, .editorial-titulo, .editorial-tagline, ' +
            '.editorial-conteudo p, .editorial-conteudo h3, ' +
            '.catalogo-titulo, .catalogo-subtitulo, .card-title, .card-description, ' +
            '.encerramento-citacao blockquote, .encerramento-citacao p, ' +
            '.timeline-heading h2, .timeline-heading p, .timeline-item'
        );

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

        revealTargets.forEach((element, index) => {
            element.classList.add('motion-reveal');
            element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
            revealObserver.observe(element);
        });
    }

    const timeline = document.querySelector('.timeline-list');
    const timelineItems = timeline ? [...timeline.querySelectorAll('.timeline-item')] : [];

    if (timeline && timelineItems.length) {
        let timelineTicking = false;

        const updateTimelineProgress = () => {
            const guide = window.innerHeight * 0.42;
            const listRect = timeline.getBoundingClientRect();

            if (listRect.top > guide) {
                timelineItems.forEach(item => {
                    item.classList.remove('is-current', 'is-past');
                    item.removeAttribute('aria-current');
                });
                timeline.style.setProperty('--timeline-progress', '0px');
                timelineTicking = false;
                return;
            }

            let activeIndex = timelineItems.findIndex(item => item.getBoundingClientRect().bottom >= guide);
            if (activeIndex < 0) activeIndex = timelineItems.length - 1;

            timelineItems.forEach((item, index) => {
                item.classList.toggle('is-current', index === activeIndex);
                item.classList.toggle('is-past', index < activeIndex);
                if (index === activeIndex) item.setAttribute('aria-current', 'step');
                else item.removeAttribute('aria-current');
            });

            const activeItem = timelineItems[activeIndex];
            const activeRect = activeItem.getBoundingClientRect();
            const markerStyle = window.getComputedStyle(activeItem, '::before');
            const markerCenter = activeRect.top + parseFloat(markerStyle.top) + parseFloat(markerStyle.height) / 2;
            const lineStart = parseFloat(window.getComputedStyle(timeline).fontSize) * 0.7;
            const progress = Math.max(0, markerCenter - listRect.top - lineStart);
            timeline.style.setProperty('--timeline-progress', `${progress}px`);
            timelineTicking = false;
        };

        const requestTimelineUpdate = () => {
            if (timelineTicking) return;
            timelineTicking = true;
            window.requestAnimationFrame(updateTimelineProgress);
        };

        window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
        window.addEventListener('resize', requestTimelineUpdate);
        updateTimelineProgress();
    }

    const siteHeader = document.querySelector('.corpus-header');

    if (siteHeader) {
        let scrollTicking = false;
        const updateHeaderOnScroll = () => {
            const currentScrollY = window.scrollY;
            siteHeader.classList.toggle('is-scrolled', currentScrollY > 24);
            scrollTicking = false;
        };

        window.addEventListener('scroll', () => {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(updateHeaderOnScroll);
        }, { passive: true });

        updateHeaderOnScroll();
    }

    const menuToggle = document.getElementById('menuToggle');
    const menuClose = document.getElementById('menuClose');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (menuToggle && menuClose && mobileDrawer && drawerBackdrop) {
        function openMenu() {
            mobileDrawer.classList.add('open');
            drawerBackdrop.classList.add('active');
            menuToggle.setAttribute('aria-expanded', 'true');
            mobileDrawer.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function closeMenu() {
            mobileDrawer.classList.remove('open');
            drawerBackdrop.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            mobileDrawer.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }

        menuToggle.addEventListener('click', openMenu);
        menuClose.addEventListener('click', closeMenu);
        drawerBackdrop.addEventListener('click', closeMenu);

        drawerLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    initMiracleMap();
});

const MIRACLE_LOCATIONS = [
    {
        id: 'lanciano',
        title: 'O Milagre de Lanciano',
        city: 'Lanciano',
        country: 'Itália',
        year: 'Séc. VIII',
        type: 'Tecido Miocárdico',
        summary: 'O mais antigo registro de transubstanciação visível, conservando músculo cardíaco e sangue do grupo AB.',
        href: 'milagre%20lanciano/lanciano.html',
        points: [
            { coords: [42.2304, 14.3903], label: 'Santuário do Milagre Eucarístico · Lanciano, Itália' }
        ]
    },
    {
        id: 'santarem',
        title: 'O Santíssimo Milagre de Santarém',
        city: 'Santarém',
        country: 'Portugal',
        year: '1247',
        type: 'Efusão Sanguínea',
        summary: 'A Hóstia Sagrada que emanou sangue contínuo, venerada há mais de 700 anos na Igreja de Santo Estêvão.',
        href: 'milagre%20santarem/santarem.html',
        points: [
            { coords: [39.2335, -8.6818], label: 'Igreja de Santo Estêvão · Santarém, Portugal' }
        ]
    },
    {
        id: 'bolsena',
        title: 'O Milagre de Bolsena e Orvieto',
        city: 'Bolsena / Orvieto',
        country: 'Itália',
        year: '1263',
        type: 'Corporal de Linho',
        summary: 'Gotas de sangue milagrosas imprimiram-se no corporal de linho, dando origem à Solenidade de Corpus Christi.',
        href: 'milagre%20bolsena%20e%20orvieto/bolsena.html',
        points: [
            { coords: [42.6434, 11.9894], label: 'Basílica de Santa Cristina · Bolsena, Itália' },
            { coords: [42.7170, 12.1136], label: 'Catedral de Orvieto · Orvieto, Itália' }
        ]
    },
    {
        id: 'daroca',
        title: 'Os Sagrados Corporais de Daroca',
        city: 'Daroca',
        country: 'Espanha',
        year: '1239',
        type: 'Incorrupção',
        summary: 'Seis Hóstias impregnadas de sangue durante um cerco militar, conservadas incorruptas ao longo dos séculos.',
        href: 'milagre%20daroca/daroca.html',
        points: [
            { coords: [41.1152, -1.4138], label: 'Basílica de Santa María de los Sagrados Corporales · Daroca, Espanha' }
        ]
    },
    {
        id: 'buenos-aires',
        title: 'O Milagre de Buenos Aires',
        city: 'Buenos Aires',
        country: 'Argentina',
        year: '1996',
        type: 'Laudo Científico',
        summary: 'Hóstia transfigurada em tecido miocárdico com glóbulos brancos ativos, analisada em laboratórios em Nova Iorque.',
        href: 'milagre%20buenos%20aires/buenosaires.html',
        points: [
            { coords: [-34.6180, -58.4282], label: 'Parroquia Santa María · Buenos Aires, Argentina' }
        ]
    },
    {
        id: 'sokolka',
        title: 'O Milagre de Sokółka',
        city: 'Sokółka',
        country: 'Polónia',
        year: '2008',
        type: 'Patologia Cardíaca',
        summary: 'Estudo histopatológico que comprovou a fusão indissociável entre a fibra do pão e tecido cardíaco em agonia.',
        href: 'milagre%20de%20Sok%C3%B3%C5%82ka/Sok%C3%B3%C5%82ka.html',
        points: [
            { coords: [53.4077, 23.5040], label: 'Kościół św. Antoniego Padewskiego · Sokółka, Polónia' }
        ]
    },
    {
        id: 'cascia',
        title: 'O Milagre de Cascia',
        city: 'Cascia',
        country: 'Itália',
        year: '1330',
        type: 'Sangue Transformado',
        summary: 'Uma Hóstia guardada entre as páginas de um breviário começou a sangrar, formando um perfil humano no papel.',
        href: 'milagre%20cascia/cascia.html',
        points: [
            { coords: [42.7189, 13.0127], label: 'Basílica de Santa Rita · Cascia, Itália' }
        ]
    },
    {
        id: 'siena',
        title: 'O Milagre de Siena',
        city: 'Siena',
        country: 'Itália',
        year: '1730',
        type: 'Incorruptibilidade',
        summary: 'Mais de 200 Hóstias furtadas foram recuperadas intactas e perfeitamente conservadas ao longo dos séculos.',
        href: 'milagre%20de%20siena/siena.html',
        points: [
            { coords: [43.3224, 11.3349], label: 'Basílica de San Francesco · Siena, Itália' }
        ]
    },
    {
        id: 'ferrara',
        title: 'O Milagre de Ferrara',
        city: 'Ferrara',
        country: 'Itália',
        year: '1171',
        type: 'Sangue Profuso',
        summary: 'No dia de Páscoa, a Hóstia sangrou de forma abundante, respingando a abóbada do altar-mor onde as marcas permanecem.',
        href: 'milagre%20de%20ferrara/ferrara.html',
        points: [
            { coords: [44.8303, 11.6277], label: 'Chiesa di Santa Maria in Vado · Ferrara, Itália' }
        ]
    },
    {
        id: 'legnica',
        title: 'O Milagre de Legnica',
        city: 'Legnica',
        country: 'Polónia',
        year: '2013',
        type: 'Tecido Miocárdico',
        summary: 'Uma Hóstia caída no chão transformou-se em fragmentos de tecido cardíaco humano sob estresse, compatível com agonia.',
        href: 'milagre%20de%20legnica/legnica.html',
        points: [
            { coords: [51.2105, 16.1732], label: 'Kościół św. Jacka · Legnica, Polónia' }
        ]
    },
    {
        id: 'blanot',
        title: 'O Milagre de Blanot',
        city: 'Blanot',
        country: 'França',
        year: '1331',
        type: 'Sangue Líquido',
        summary: 'Um fragmento de Hóstia caído sobre o corporal transformou-se instantaneamente em uma mancha de sangue vivo.',
        href: 'milagre%20de%20blanot/blanot.html',
        points: [
            { coords: [47.1714, 4.2342], label: 'Église Saint-Andoche · Blanot, França' }
        ]
    },
    {
        id: 'alatri',
        title: 'O Milagre de Alatri',
        city: 'Alatri',
        country: 'Itália',
        year: '1228',
        type: 'Carne Consumada',
        summary: 'Uma Hóstia usada em um feitiço de amor converteu-se em carne humana visível, preservada até hoje.',
        href: 'milagre%20de%20alatri/alatri.html',
        points: [
            { coords: [41.7266, 13.3423], label: 'Alatri, Itália' }
        ]
    }
];

function initMiracleMap() {
    const mapElement = document.getElementById('mapa-eucaristico');
    const listElement = document.getElementById('mapaLista');
    const resetButton = document.getElementById('mapaReset');
    const summaryElement = document.getElementById('mapaResumo');

    if (!mapElement || !listElement) return;

    const hasLeaflet = Boolean(window.L && typeof window.L.map === 'function');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const markersById = new Map();
    const itemsById = new Map();

    let map = null;
    let allBounds = null;
    let focusSequence = 0;

    const totalMiracles = MIRACLE_LOCATIONS.length;
    const totalCountries = new Set(MIRACLE_LOCATIONS.map(miracle => miracle.country)).size;
    if (summaryElement) {
        summaryElement.textContent = `${totalMiracles} milagres · ${totalCountries} países`;
    }

    const setActiveMiracle = (activeId) => {
        itemsById.forEach((item, id) => {
            const isActive = id === activeId;
            item.classList.toggle('is-active', isActive);
            if (hasLeaflet) item.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        markersById.forEach((markers, id) => {
            markers.forEach(marker => {
                const icon = marker.getElement();
                if (icon) icon.classList.toggle('is-ativo', id === activeId);
            });
        });
    };

    if (hasLeaflet) {
        map = L.map(mapElement, {
            center: [35, 5],
            zoom: 3,
            minZoom: 2,
            maxZoom: 18,
            scrollWheelZoom: false,
            worldCopyJump: true
        });
        map.zoomControl.setPosition('topright');

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
        }).addTo(map);

        map.on('click', () => map.scrollWheelZoom.enable());
        map.on('focus', () => map.scrollWheelZoom.enable());
        map.on('blur', () => map.scrollWheelZoom.disable());

        const markerIcon = L.divIcon({
            className: 'mapa-marcador',
            html: '<span class="mapa-marcador-corpo" aria-hidden="true"></span>',
            iconSize: [34, 34],
            iconAnchor: [17, 17],
            popupAnchor: [0, -18]
        });

        const createPopupContent = (miracle, point) => {
            const container = document.createElement('div');
            container.className = 'mapa-popup';

            const kicker = document.createElement('span');
            kicker.className = 'mapa-popup-kicker';
            kicker.textContent = `${miracle.year} · ${miracle.type}`;

            const title = document.createElement('h3');
            title.className = 'mapa-popup-titulo';
            title.textContent = miracle.title;

            const location = document.createElement('p');
            location.className = 'mapa-popup-local';
            location.textContent = point.label;

            const description = document.createElement('p');
            description.className = 'mapa-popup-descricao';
            description.textContent = miracle.summary;

            const link = document.createElement('a');
            link.className = 'mapa-popup-link';
            link.href = miracle.href;
            link.textContent = 'Ver documentação →';

            container.append(kicker, title, location, description, link);
            return container;
        };

        allBounds = L.latLngBounds([]);

        MIRACLE_LOCATIONS.forEach(miracle => {
            const markers = miracle.points.map(point => {
                const marker = L.marker(point.coords, {
                    icon: markerIcon,
                    title: `${miracle.title} — ${point.label}`,
                    alt: `${miracle.title} — ${point.label}`,
                    keyboard: true,
                    riseOnHover: true
                });

                marker.bindPopup(createPopupContent(miracle, point), {
                    className: 'mapa-popup-container',
                    maxWidth: 300,
                    minWidth: 220,
                    autoPanPadding: [26, 26]
                });
                marker.on('popupopen', () => setActiveMiracle(miracle.id));
                marker.addTo(map);
                allBounds.extend(marker.getLatLng());
                return marker;
            });
            markersById.set(miracle.id, markers);
        });

        map.fitBounds(allBounds, { padding: [36, 36] });

        const focusMiracle = (miracle) => {
            const markers = markersById.get(miracle.id);
            if (!map || !markers || !markers.length) return;

            const sequence = ++focusSequence;
            const primaryMarker = markers[0];
            const duration = reduceMotion ? 0 : 0.85;
            let popupOpened = false;

            const openPopup = () => {
                if (popupOpened || sequence !== focusSequence) return;
                popupOpened = true;
                primaryMarker.openPopup();
            };

            setActiveMiracle(miracle.id);
            map.once('moveend', openPopup);

            if (markers.length > 1) {
                map.flyToBounds(L.latLngBounds(markers.map(marker => marker.getLatLng())), {
                    padding: [56, 56],
                    maxZoom: 10,
                    duration
                });
            } else {
                map.flyTo(primaryMarker.getLatLng(), Math.max(map.getZoom(), 11), { duration });
            }

            if (duration === 0) openPopup();
            else window.setTimeout(openPopup, 1100);
        };

        MIRACLE_LOCATIONS.forEach(miracle => {
            const listItem = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'mapa-item';
            button.setAttribute('aria-pressed', 'false');

            const pin = document.createElement('span');
            pin.className = 'mapa-item-marcador';
            pin.setAttribute('aria-hidden', 'true');

            const text = document.createElement('span');
            text.className = 'mapa-item-texto';

            const name = document.createElement('span');
            name.className = 'mapa-item-nome';
            name.textContent = miracle.city;

            const meta = document.createElement('span');
            meta.className = 'mapa-item-meta';
            meta.textContent = `${miracle.country} · ${miracle.year}`;

            text.append(name, meta);
            button.append(pin, text);
            button.addEventListener('click', () => focusMiracle(miracle));

            itemsById.set(miracle.id, button);
            listItem.appendChild(button);
            listElement.appendChild(listItem);
        });

        if (resetButton) {
            resetButton.addEventListener('click', () => {
                focusSequence += 1;
                map.closePopup();
                setActiveMiracle(null);
                map.flyToBounds(allBounds, {
                    padding: [36, 36],
                    duration: reduceMotion ? 0 : 0.85
                });
            });
        }
    } else {
        mapElement.classList.add('mapa-indisponivel');
        const notice = document.createElement('p');
        notice.className = 'mapa-aviso';
        notice.textContent = 'O mapa interativo não pôde ser carregado agora. Use a lista ao lado para visitar a documentação de cada milagre.';
        mapElement.appendChild(notice);

        if (resetButton) resetButton.hidden = true;

        MIRACLE_LOCATIONS.forEach(miracle => {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.className = 'mapa-item';
            link.href = miracle.href;

            const pin = document.createElement('span');
            pin.className = 'mapa-item-marcador';
            pin.setAttribute('aria-hidden', 'true');

            const text = document.createElement('span');
            text.className = 'mapa-item-texto';

            const name = document.createElement('span');
            name.className = 'mapa-item-nome';
            name.textContent = miracle.city;

            const meta = document.createElement('span');
            meta.className = 'mapa-item-meta';
            meta.textContent = `${miracle.country} · ${miracle.year}`;

            text.append(name, meta);
            link.append(pin, text);
            listItem.appendChild(link);
            listElement.appendChild(listItem);
        });
    }
}
