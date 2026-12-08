/**
 * Dzieli dłuższy tekst na linie o sensownej długości, aby nie wychodził poza okładkę SVG.
 */
function podzielNaLinie(tekst, maxZnakow = 18, maxLinii = 4) {
    const slowa = String(tekst ?? '').trim().split(/\s+/).filter(Boolean);
    if (slowa.length === 0) return [''];

    const linie = [];
    let obecna = '';

    for (const slowo of slowa) {
        // Jeśli pojedyncze słowo jest bardzo długie, przytnij je z wielokropkiem
        const frag = slowo.length > maxZnakow ? `${slowo.slice(0, maxZnakow - 1)}…` : slowo;
        const kandydat = obecna ? `${obecna} ${frag}` : frag;

        if (kandydat.length <= maxZnakow) {
            obecna = kandydat;
        } else {
            linie.push(obecna);
            obecna = frag;
            if (linie.length === maxLinii) break;
        }
    }

    if (linie.length < maxLinii && obecna) {
        linie.push(obecna);
    } else if (linie.length === maxLinii && obecna && !linie[maxLinii - 1].endsWith('…')) {
        linie[maxLinii - 1] = `${linie[maxLinii - 1].slice(0, maxZnakow - 1)}…`;
    }

    return linie;
}

/**
 * Generuje prostą okładkę SVG jako ciąg znaków (data URI), dzięki czemu
 * obrazki ładują się w 100% offline i mieszczą dłuższe napisy w ramce.
 */
function zrobOkladke(tytul, autor, kolor) {
    const linieTytulu = podzielNaLinie(tytul, 17, 4);
    const linieAutora = podzielNaLinie(autor, 22, 2);
    const rozmiarTytulu = linieTytulu.length >= 3 ? 15 : 17;
    const odstepTytulu = rozmiarTytulu + 5;

    const tspanyTytulu = linieTytulu
        .map((linia, idx) => `<tspan x="110" dy="${idx === 0 ? 0 : odstepTytulu}">${escapeHtml(linia)}</tspan>`)
        .join('');

    const startAutoraY = Math.min(205, 105 + linieTytulu.length * odstepTytulu + 16);
    const tspanyAutora = linieAutora
        .map((linia, idx) => `<tspan x="110" dy="${idx === 0 ? 0 : 16}">${escapeHtml(linia)}</tspan>`)
        .join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="300" viewBox="0 0 220 300">
        <rect width="220" height="300" rx="8" fill="${kolor}"/>
        <rect x="14" y="14" width="192" height="272" rx="4" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <text x="110" y="98" fill="#ffffff" font-family="Segoe UI, sans-serif" font-size="${rozmiarTytulu}" font-weight="bold" text-anchor="middle">${tspanyTytulu}</text>
        <text x="110" y="${startAutoraY}" fill="rgba(255,255,255,0.85)" font-family="Segoe UI, sans-serif" font-size="13" text-anchor="middle">${tspanyAutora}</text>
        <text x="110" y="265" fill="rgba(255,255,255,0.65)" font-family="Segoe UI, sans-serif" font-size="11" text-anchor="middle">OKŁADKA KSIĄŻKI</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// 12 pozycji startowych: zawiera m.in. bardzo długi tytuł (id: 4),
// rekord celowo bez okładki (id: 2) oraz książki z oceną 0.
const DANE_STARTOWE = [
    { id: 1, tytul: "Wiedźmin: Ostatnie Życzenie", autor: "Andrzej Sapkowski", status: "Przeczytane", ocena: 9, data: "2026-10-01", okladka: zrobOkladke("Wiedźmin", "A. Sapkowski", "#312e81"), notatki: "Świetne otwarcie cyklu." },
    { id: 2, tytul: "Hobbit, czyli tam i z powrotem", autor: "J.R.R. Tolkien", status: "W trakcie", ocena: 8, data: "2026-11-05", okladka: "", notatki: "Rekord testowy bez zdjęcia okładki." },
    { id: 3, tytul: "Solaris", autor: "Stanisław Lem", status: "Do przeczytania", ocena: 0, data: "2026-11-15", okladka: zrobOkladke("Solaris", "Stanisław Lem", "#0f766e"), notatki: "Ocena równa 0." },
    { id: 4, tytul: "Kroniki Diuny: Opowieść o pustynnej planecie Arrakis, polityce rodów i dojrzewaniu młodego dziedzica w obliczu nieznanego losu", autor: "Frank Herbert", status: "W trakcie", ocena: 9, data: "2026-11-18", okladka: zrobOkladke("Kroniki Diuny", "Frank Herbert", "#b45309"), notatki: "Rekord z bardzo długim tytułem." },
    { id: 5, tytul: "Rok 1984", autor: "George Orwell", status: "Przeczytane", ocena: 9, data: "2026-09-20", okladka: zrobOkladke("Rok 1984", "George Orwell", "#1e293b"), notatki: "Klasyka antyutopii." },
    { id: 6, tytul: "Fahrenheit 451", autor: "Ray Bradbury", status: "Przeczytane", ocena: 8, data: "2026-09-28", okladka: zrobOkladke("Fahrenheit 451", "Ray Bradbury", "#991b1b"), notatki: "Krótka i mocna powieść." },
    { id: 7, tytul: "Lśnienie", autor: "Stephen King", status: "W trakcie", ocena: 7, data: "2026-11-22", okladka: zrobOkladke("Lśnienie", "Stephen King", "#4c1d95"), notatki: "Klimat hotelu Overlook." },
    { id: 8, tytul: "Folwark zwierzęcy", autor: "George Orwell", status: "Przeczytane", ocena: 8, data: "2026-08-14", okladka: zrobOkladke("Folwark zwierzęcy", "George Orwell", "#166534"), notatki: "Satyra polityczna." },
    { id: 9, tytul: "Neuromanta", autor: "William Gibson", status: "Do przeczytania", ocena: 0, data: "2026-12-01", okladka: zrobOkladke("Neuromanta", "William Gibson", "#1d4ed8"), notatki: "Do przeczytania w wolnej chwili." },
    { id: 10, tytul: "Dżuma", autor: "Albert Camus", status: "Przeczytane", ocena: 8, data: "2026-07-11", okladka: zrobOkladke("Dżuma", "Albert Camus", "#374151"), notatki: "Warto wrócić do notatek." },
    { id: 11, tytul: "Mistrz i Małgorzata", autor: "Michaił Bułhakow", status: "W trakcie", ocena: 9, data: "2026-11-29", okladka: zrobOkladke("Mistrz i Małgorzata", "M. Bułhakow", "#831843"), notatki: "Świetny kontrast wątków." },
    { id: 12, tytul: "Paragraf 22", autor: "Joseph Heller", status: "Do przeczytania", ocena: 0, data: "2026-12-03", okladka: zrobOkladke("Paragraf 22", "Joseph Heller", "#065f46"), notatki: "Na zimową listę lektur." }
];

// Aktualna lista książek w pamięci aplikacji oraz ID ostatnio wybranej pozycji
let ksiazki = [];
let aktywneIdKsiazki = null;

// Inicjalizacja aplikacji po załadowaniu drzewa DOM
document.addEventListener('DOMContentLoaded', () => {
    // Ustawia domyślnie dzisiejszą datę w polu daty formularza
    const dzis = new Date().toISOString().split('T')[0];
    const dataInput = document.getElementById('data');
    if (dataInput) dataInput.value = dzis;

    // Wczytuje dane z localStorage lub inicjalizuje danymi startowymi
    ksiazki = wczytajKsiazki();
    if (ksiazki.length > 0) {
        aktywneIdKsiazki = ksiazki[0].id;
    }

    // Renderuje katalog i dopasowuje widoczny ekran do aktualnego hasha w pasku adresu
    renderujListe();
    zsynchronizujZAdresem();
});

// Reaguje na zmianę części adresu po '#' (np. kliknięcie Wstecz/Dalej lub ręczna zmiana hasha)
window.addEventListener('hashchange', zsynchronizujZAdresem);

// Pobiera książki z localStorage; jeśli brak lub uszkodzone dane, zapisuje DANE_STARTOWE
function wczytajKsiazki() {
    const zapisane = localStorage.getItem('ksiazki');
    if (zapisane) {
        try {
            const parsed = JSON.parse(zapisane);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        } catch (err) {
            console.warn('Błąd odczytu localStorage:', err);
        }
    }
    localStorage.setItem('ksiazki', JSON.stringify(DANE_STARTOWE));
    return [...DANE_STARTOWE];
}

// Zapisuje aktualny stan tablicy książek w localStorage
function zapiszKsiazki() {
    localStorage.setItem('ksiazki', JSON.stringify(ksiazki));
}

// Wyszukuje książkę po jej liczbowym ID
function znajdzKsiazkePoId(id) {
    const numId = Number(id);
    return ksiazki.find(k => Number(k.id) === numId) || null;
}

// Zmienia hash w pasku adresu przeglądarki (np. #katalog lub #szczegoly?id=2)
function nawigujDo(ekran, idKsiazki = null) {
    if (ekran === 'szczegoly') {
        const doceloweId = idKsiazki ?? aktywneIdKsiazki ?? (ksiazki[0] && ksiazki[0].id);
        window.location.hash = doceloweId ? `#szczegoly?id=${doceloweId}` : '#szczegoly';
    } else {
        window.location.hash = `#${ekran}`;
    }
}

// Odczytuje ekran oraz opcjonalny parametr ?id=... z adresu i pokazuje właściwą sekcję
function zsynchronizujZAdresem() {
    const rawHash = window.location.hash.replace(/^#/, '') || 'start';
    const [sciezka, queryString] = rawHash.split('?');
    const params = new URLSearchParams(queryString || '');

    const poprawneEkrany = ['start', 'katalog', 'szczegoly', 'formularz'];
    const ekran = poprawneEkrany.includes(sciezka) ? sciezka : 'start';

    // Ukrywa wszystkie sekcje ekranów i odsłania tylko aktywną
    document.querySelectorAll('.ekran').forEach(e => e.classList.add('ukryty'));
    const sekcja = document.getElementById(`ekran-${ekran}`);
    if (sekcja) sekcja.classList.remove('ukryty');

    // Podświetla aktywny link w górnym menu nawigacji
    document.querySelectorAll('.navbar nav a').forEach(a => a.classList.remove('active'));
    const link = document.getElementById(`btn-${ekran}`);
    if (link) link.classList.add('active');

    // Odświeża zawartość widoku katalogu lub szczegółów konkretnej książki
    if (ekran === 'katalog') {
        renderujListe();
    } else if (ekran === 'szczegoly') {
        const idZAdresu = params.get('id') || aktywneIdKsiazki || (ksiazki[0] && ksiazki[0].id);
        otworzSzczegolyPoId(idZAdresu);
    }
}

// Buduje listę książek w widoku katalogu
function renderujListe() {
    const kontener = document.getElementById('lista-ksiazek');
    if (!kontener) return;
    kontener.innerHTML = '';

    if (ksiazki.length === 0) {
        kontener.innerHTML = '<p class="placeholder-info">Brak książek w katalogu.</p>';
        return;
    }

    ksiazki.forEach(ksiazka => {
        const div = document.createElement('div');
        div.className = 'ksiazka-item';
        div.innerHTML = `
            <div class="ksiazka-meta">
                <strong>${escapeHtml(ksiazka.tytul)}</strong>
                <small>${escapeHtml(ksiazka.autor)} • Ocena: ${ksiazka.ocena ?? 0}/10</small>
            </div>
            <span class="status-badge">[${escapeHtml(ksiazka.status)}]</span>
        `;
        // Kliknięcie pozycji przechodzi do ekranu szczegółów z odpowiednim ID w adresie
        div.onclick = () => {
            aktywneIdKsiazki = ksiazka.id;
            renderujPodgladWBok(ksiazka.id);
            nawigujDo('szczegoly', ksiazka.id);
        };
        kontener.appendChild(div);
    });
}

// Aktualizuje boczny panel podglądu wybranej książki
function renderujPodgladWBok(id) {
    const k = znajdzKsiazkePoId(id);
    const panel = document.getElementById('panel-podgladu');
    if (!panel || !k) return;

    panel.innerHTML = `
        <h3>${escapeHtml(k.tytul)}</h3>
        <p><strong>Autor:</strong> ${escapeHtml(k.autor)}</p>
        <p><strong>Status:</strong> ${escapeHtml(k.status)}</p>
        <p><strong>Ocena:</strong> ${k.ocena ?? 0}/10</p>
        <button type="button" class="btn-primary" style="margin-top: 12px;" onclick="nawigujDo('szczegoly', ${k.id})">
            Zobacz szczegóły książki
        </button>
    `;
}

// Renderuje pełny widok szczegółów książki po przekazanym ID
function otworzSzczegolyPoId(id) {
    const k = znajdzKsiazkePoId(id);
    const panel = document.getElementById('panel-szczegolow-pelny');
    if (!panel) return;

    if (!k) {
        panel.innerHTML = `
            <p class="placeholder-info">Nie znaleziono książki o podanym ID.</p>
            <button type="button" class="btn-secondary" style="margin-top: 10px;" onclick="nawigujDo('katalog')">Wróć do katalogu</button>
        `;
        return;
    }

    aktywneIdKsiazki = k.id;

    // Gdy książka nie ma okładki, wyświetla czytelny box zastępczy
    const okladkaHtml = k.okladka
        ? `<img src="${escapeHtml(k.okladka)}" alt="Okładka: ${escapeHtml(k.tytul)}" class="okladka-img">`
        : `<div class="brak-okladki">Brak zdjęcia okładki</div>`;

    panel.innerHTML = `
        <div class="szczegoly-grid">
            <div>${okladkaHtml}</div>
            <div>
                <p class="id-info">ID rekordu: <strong>${k.id}</strong></p>
                <h3>${escapeHtml(k.tytul)}</h3>
                <p><strong>Autor:</strong> ${escapeHtml(k.autor)}</p>
                <p><strong>Status:</strong> <span id="aktualny-status-tekst">${escapeHtml(k.status)}</span></p>
                <p><strong>Ocena:</strong> ${k.ocena ?? 0}/10</p>
                <p><strong>Data dodania:</strong> ${escapeHtml(k.data || '-')}</p>
                <p><strong>Notatki:</strong> ${escapeHtml(k.notatki || 'Brak notatek')}</p>

                <div class="form-group" style="margin-top: 16px;">
                    <label for="select-status-${k.id}">Zmień status czytania</label>
                    <select id="select-status-${k.id}">
                        <option value="Do przeczytania" ${k.status === 'Do przeczytania' ? 'selected' : ''}>Do przeczytania</option>
                        <option value="W trakcie" ${k.status === 'W trakcie' ? 'selected' : ''}>W trakcie</option>
                        <option value="Przeczytane" ${k.status === 'Przeczytane' ? 'selected' : ''}>Przeczytane</option>
                    </select>
                </div>

                <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px;">
                    <button type="button" class="btn-primary" onclick="zmienStatus(${k.id})">Edytuj status</button>
                    <button type="button" class="btn-secondary" onclick="usunKsiazke(${k.id})" style="background-color: #fee2e2; color: #991b1b;">Usuń pozycję</button>
                </div>
                <small id="status-potwierdzenie" style="display: block; margin-top: 8px; color: #166534;"></small>
            </div>
        </div>
    `;
}

// Zapisuje nowy status wybranej książki w stanie i localStorage
function zmienStatus(id) {
    const k = znajdzKsiazkePoId(id);
    const select = document.getElementById(`select-status-${id}`);
    if (!k || !select) return;

    k.status = select.value;
    zapiszKsiazki();
    renderujListe();
    otworzSzczegolyPoId(id);

    const potwierdzenie = document.getElementById('status-potwierdzenie');
    if (potwierdzenie) {
        potwierdzenie.textContent = `Zapisano status: ${select.value}`;
    }
}

// Waliduje formularz, generuje okładkę i dopisuje nową książkę do katalogu
function dodajKsiazke(e) {
    e.preventDefault();

    const tytulInput = document.getElementById('tytul');
    const autorInput = document.getElementById('autor');
    const statusInput = document.getElementById('status');
    const dataInput = document.getElementById('data');

    let poprawnie = true;
    document.querySelectorAll('.error-msg').forEach(el => (el.textContent = ''));

    const tytul = tytulInput.value.trim();
    const autor = autorInput.value.trim();

    if (!tytul) {
        document.querySelector('[id-error="tytul"]').textContent = 'Tytuł jest wymagany!';
        poprawnie = false;
    }

    if (!autor) {
        document.querySelector('[id-error="autor"]').textContent = 'Autor jest wymagany!';
        poprawnie = false;
    }

    if (!poprawnie) return;

    // Dobiera kolor okładki pod wybrany status czytania
    const kolorPoStatusie = {
        "Do przeczytania": "#1d4ed8",
        "W trakcie": "#b45309",
        "Przeczytane": "#15803d"
    };
    const kolor = kolorPoStatusie[statusInput.value] || "#4f46e5";

    // Nadaje kolejne unikalne ID na podstawie najwyższego istniejącego ID
    const maxId = ksiazki.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0);
    const nowaKsiazka = {
        id: maxId + 1,
        tytul,
        autor,
        status: statusInput.value,
        ocena: 0,
        data: dataInput.value,
        okladka: zrobOkladke(tytul, autor, kolor),
        notatki: ""
    };

    ksiazki.push(nowaKsiazka);
    zapiszKsiazki();

    tytulInput.value = '';
    autorInput.value = '';
    nawigujDo('katalog');
}

// Usuwa wskazaną książkę i wraca do widoku katalogu
function usunKsiazke(id) {
    const idx = ksiazki.findIndex(k => Number(k.id) === Number(id));
    if (idx === -1) return;

    ksiazki.splice(idx, 1);
    zapiszKsiazki();
    renderujListe();
    nawigujDo('katalog');
}

// Chroni tekst wstawiany do HTML przed znakami specjalnymi
function escapeHtml(tekst) {
    return String(tekst ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}