import { getPokemon } from './api.js';

const pokemon1Input = document.getElementById('pokemon1');
const pokemon2Input = document.getElementById('pokemon2');
const compareBtn = document.getElementById('compareBtn');
const battleBtn = document.getElementById('battleBtn');
const statusEl = document.getElementById('status');
const card1El = document.getElementById('card1');
const card2El = document.getElementById('card2');
const resultsEl = document.getElementById('results');

let pokemon1Data = null;
let pokemon2Data = null;

compareBtn.addEventListener('click', async () => {
    await loadPokemonData();
});

battleBtn.addEventListener('click', async () => {
    if (!pokemon1Data || !pokemon2Data) {
        await loadPokemonData();
    }
    simulateBattle();
});

const randomBtn = document.getElementById('randomBtn');
randomBtn.addEventListener('click', () => {
    const randomIds = [Math.ceil(Math.random() * 151), Math.ceil(Math.random() * 151)];
    pokemon1Input.value = randomIds[0];
    pokemon2Input.value = randomIds[1];
    statusEl.textContent = 'נבחרו פוקימונים אקראיים, לחץ טען להשוואה.';
});

async function loadPokemonData() {
    const first = pokemon1Input.value || 'pikachu';
    const second = pokemon2Input.value || 'charizard';

    statusEl.textContent = 'טוען פוקימונים מה-API...';
    resultsEl.innerHTML = '';

    try {
        const [p1, p2] = await Promise.all([getPokemon(first), getPokemon(second)]);
        pokemon1Data = p1;
        pokemon2Data = p2;
        statusEl.textContent = `טענתי את ${p1.name} ו-${p2.name}. לחץ קרב להתחלת התהליך.`;
        renderPokemonCard(card1El, p1);
        renderPokemonCard(card2El, p2);
        showComparison(p1, p2);
    } catch (error) {
        statusEl.textContent = error.message;
        card1El.innerHTML = '';
        card2El.innerHTML = '';
        resultsEl.innerHTML = '';
    }
}

function renderPokemonCard(container, pokemon) {
    container.innerHTML = `
        <div class="pokemon-header">
            <span class="pokemon-id">#${pokemon.id}</span>
            <h2>${pokemon.name}</h2>
            <p class="pokemon-types">${pokemon.types.join(' | ')}</p>
        </div>
        <img src="${pokemon.image}" alt="${pokemon.name}" />
        <div class="stats">
            ${renderStat('hp', pokemon.stats.hp)}
            ${renderStat('attack', pokemon.stats.attack)}
            ${renderStat('defense', pokemon.stats.defense)}
            ${renderStat('special-attack', pokemon.stats['special-attack'])}
            ${renderStat('special-defense', pokemon.stats['special-defense'])}
            ${renderStat('speed', pokemon.stats.speed)}
        </div>
    `;
}

function renderStat(name, value) {
    const maxValue = 255;
    const percent = Math.min(100, Math.round((value / maxValue) * 100));
    return `
        <div class="stat">
            <label><span>${name}</span><strong>${value}</strong></label>
            <div class="stat-bar"><span style="width: ${percent}%;"></span></div>
        </div>
    `;
}

function showComparison(p1, p2) {
    const p1Total = getTotalStats(p1);
    const p2Total = getTotalStats(p2);
    const winner = p1Total === p2Total ? 'שוויון' : p1Total > p2Total ? p1.name : p2.name;

    resultsEl.innerHTML = `
        <h3>השוואת פוקימונים</h3>
        <p>סה"כ סטטיסטיקות: ${p1.name} = ${p1Total}, ${p2.name} = ${p2Total}</p>
        <div class="battle-result">
            <p><strong>העדפת מנצח לפי סך הסטטיסטיקות:</strong> ${winner}</p>
        </div>
    `;
}

function getTotalStats(pokemon) {
    return Object.values(pokemon.stats).reduce((sum, value) => sum + value, 0);
}

function simulateBattle() {
    if (!pokemon1Data || !pokemon2Data) {
        statusEl.textContent = 'צריך קודם לטעון פוקימונים.';
        return;
    }

    const battle = createBattle(pokemon1Data, pokemon2Data);
    const log = battle.log.map((line) => `<li>${line}</li>`).join('');
    const winner = battle.winner;

    resultsEl.innerHTML = `
        <h3>קרב אוטומטי</h3>
        <div class="battle-log">
            <ul>${log}</ul>
        </div>
        <p class="final-winner">המנצח: ${winner}</p>
    `;
    statusEl.textContent = `הקרב הסתיים: ${winner} ניצח.`;
}

function createBattle(p1, p2) {
    const fighter1 = { ...p1, currentHp: p1.stats.hp };
    const fighter2 = { ...p2, currentHp: p2.stats.hp };
    const log = [];

    const getOrder = () => {
        if (fighter1.stats.speed === fighter2.stats.speed) {
            return Math.random() > 0.5 ? [fighter1, fighter2] : [fighter2, fighter1];
        }
        return fighter1.stats.speed > fighter2.stats.speed ? [fighter1, fighter2] : [fighter2, fighter1];
    };

    let [attacker, defender] = getOrder();
    log.push(`הקרב מתחיל! ${attacker.name} תוקף ראשון.`);

    for (let round = 1; round <= 12; round += 1) {
        const damage = calculateDamage(attacker, defender);
        defender.currentHp = Math.max(0, defender.currentHp - damage);
        log.push(`${round}. ${attacker.name} גורם ${damage} נזק ל-${defender.name}. HP נותר: ${defender.currentHp}.`);

        if (defender.currentHp === 0) {
            log.push(`${defender.name} נפל בקרב!`);
            break;
        }

        [attacker, defender] = [defender, attacker];
    }

    const winner = fighter1.currentHp === fighter2.currentHp
        ? (Math.random() > 0.5 ? fighter1.name : fighter2.name)
        : (fighter1.currentHp > fighter2.currentHp ? fighter1.name : fighter2.name);

    if (fighter1.currentHp === fighter2.currentHp) {
        log.push('הקרב נגמר בשוויון, המערכת בחרה מנצח אקראי.');
    }

    return { winner, log };
}

function calculateDamage(attacker, defender) {
    const base = Math.max(1, attacker.stats.attack - Math.floor(defender.stats.defense * 0.6));
    const variability = Math.floor(Math.random() * 6);
    return Math.max(1, base + variability);
}

loadPokemonData();
